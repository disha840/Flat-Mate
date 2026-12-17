
const User = require("../models/usermodel");
const Membership = require("../models/Membership");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");

const simplifyDebts = require("../utils/greedyalgorithm");

const getHouseholdBalances = async (req, res) => {
  try {
    // 1. Get logged-in user
    const currentUser = await User.findById(req.user.id);

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const householdId = currentUser.lastActiveHousehold;

    if (!householdId) {
      return res.status(400).json({
        success: false,
        message: "No active household selected",
      });
    }

    // 2. Verify active household membership
    const myMembership = await Membership.findOne({
      household: householdId,
      user: currentUser._id,
      status: "active",
    });

    if (!myMembership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active household member",
      });
    }

    // 3. Fetch active household members
    const memberships = await Membership.find({
      household: householdId,
      status: "active",
    }).populate("user", "name email avatar");

    const balanceMap = new Map();

    memberships.forEach((membership) => {
      if (!membership.user) return;

      const user = membership.user;
      const userId = user._id.toString();

      balanceMap.set(userId, {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        },
        totalPaid: 0,
        totalShare: 0,
        settlementAdjustment: 0,
        confirmedSettlementAmount: 0,
        pendingOutgoing: 0,
        pendingIncoming: 0,
        netBalance: 0,
        actualNetBalance: 0,
      });
    });

    // 4. Fetch household expenses
    const expenses = await Expense.find({
      household: householdId,
      isDeleted: false,
    });

    expenses.forEach((expense) => {
      const paidById = expense.paidBy.toString();

      if (balanceMap.has(paidById)) {
        balanceMap.get(paidById).totalPaid += expense.amount;
      }

      expense.splits.forEach((split) => {
        const userId = split.user.toString();

        if (balanceMap.has(userId)) {
          balanceMap.get(userId).totalShare += split.amount;
        }
      });
    });

    // 5. Fetch confirmed and pending settlements
    const settlements = await Settlement.find({
      household: householdId,
      status: {
        $in: ["confirmed", "pending"],
      },
    });

    settlements.forEach((settlement) => {
      const fromId = settlement.fromUser.toString();
      const toId = settlement.toUser.toString();

      if (!balanceMap.has(fromId) || !balanceMap.has(toId)) {
        return;
      }

      const payer = balanceMap.get(fromId);
      const receiver = balanceMap.get(toId);

      if (settlement.status === "confirmed") {
        payer.settlementAdjustment += settlement.amount;
        receiver.settlementAdjustment -= settlement.amount;

        payer.confirmedSettlementAmount += settlement.amount;
      }

      if (settlement.status === "pending") {
        // Temporarily reserve pending payment amount
        payer.settlementAdjustment += settlement.amount;
        receiver.settlementAdjustment -= settlement.amount;

        payer.pendingOutgoing += settlement.amount;
        receiver.pendingIncoming += settlement.amount;
      }
    });

    // 6. Calculate actual and available balances
    const members = Array.from(balanceMap.values()).map((member) => {
      member.actualNetBalance =
        member.totalPaid -
        member.totalShare +
        member.confirmedSettlementAmount;

      // Includes pending payment reservations
      member.netBalance =
        member.totalPaid -
        member.totalShare +
        member.settlementAdjustment;

      return member;
    });

    // 7. Generate remaining suggested transactions
    const transactions = simplifyDebts(members);

    // 8. Get current user's balance
    const myBalance = members.find(
      (member) =>
        member.user._id.toString() === currentUser._id.toString()
    );

    // 9. Fetch current user's pending outgoing cash requests
    const pendingOutgoingRequests = await Settlement.find({
      household: householdId,
      fromUser: currentUser._id,
      method: "cash",
      status: "pending",
    })
      .populate("toUser", "name avatar")
      .sort({ createdAt: -1 });

    // 10. Send response
    return res.status(200).json({
      success: true,
      household: householdId,
      myBalance,
      members,
      transactions,
      pendingOutgoingRequests,
    });

  } catch (error) {
    console.error("Get Household Balances:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch household balances",
    });
  }
};

module.exports = {
  getHouseholdBalances,
};

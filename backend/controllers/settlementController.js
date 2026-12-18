
const User = require("../models/usermodel");
const Membership = require("../models/Membership");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");
const Notification=require("../models/Notifications")
const cloudinary = require("../utils/cloudinary");
const simplifyDebts = require("../utils/greedyalgorithm");


const mongoose = require("mongoose");



const createCashSettlement = async (req, res) => {
  let uploadedPublicId = null;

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

    // 2. Get receiver and amount
    const { toUser, amount } = req.body;

    console.log("BODY:", req.body);
console.log("FILES:", req.files);
console.log("PAYMENT PROOF:", req.files?.paymentProof);


if (req.files?.paymentProof) {
  console.log("File name:", req.files.paymentProof.name);
  console.log("File type:", req.files.paymentProof.mimetype);
  console.log("File size:", req.files.paymentProof.size);
}

    if (!toUser || amount === undefined || amount === "") {
      return res.status(400).json({
        success: false,
        message: "Receiver and amount are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(toUser)) {
      return res.status(400).json({
        success: false,
        message: "Invalid receiver ID",
      });
    }

    const settlementAmount = Number(amount);

    if (
      !Number.isSafeInteger(settlementAmount) ||
      settlementAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid amount in paise",
      });
    }

    if (currentUser._id.toString() === toUser.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot pay yourself",
      });
    }

    // 3. Verify active household members
    const memberships = await Membership.find({
      household: householdId,
      status: "active",
    }).populate("user", "name email avatar");

    const payerMembership = memberships.find(
      (membership) =>
        membership.user?._id.toString() ===
        currentUser._id.toString()
    );

    const receiverMembership = memberships.find(
      (membership) =>
        membership.user?._id.toString() === toUser.toString()
    );

    if (!payerMembership || !receiverMembership) {
      return res.status(403).json({
        success: false,
        message: "Both users must be active household members",
      });
    }

    // 4. Initialize household balance map
    const balanceMap = new Map();

    memberships.forEach((membership) => {
      if (!membership.user) return;

      const userId = membership.user._id.toString();

      balanceMap.set(userId, {
        user: membership.user._id,
        totalPaid: 0,
        totalShare: 0,
        settlementAdjustment: 0,
        netBalance: 0,
      });
    });

    // 5. Calculate expenses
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

    // 6. Include BOTH confirmed and pending settlements
    const settlements = await Settlement.find({
      household: householdId,
      status: {
        $in: ["confirmed", "pending"],
      },
    });

    settlements.forEach((settlement) => {
      const fromId = settlement.fromUser.toString();
      const toId = settlement.toUser.toString();

      if (balanceMap.has(fromId) && balanceMap.has(toId)) {
        // Reduce payer's payable balance
        balanceMap.get(fromId).settlementAdjustment +=
          settlement.amount;

        // Reduce receiver's receivable balance
        balanceMap.get(toId).settlementAdjustment -=
          settlement.amount;
      }
    });

    // 7. Calculate net balances
    const members = Array.from(balanceMap.values()).map((member) => {
      member.netBalance =
        member.totalPaid -
        member.totalShare +
        member.settlementAdjustment;

      return member;
    });

    // 8. Generate suggested transactions
    const suggestedTransactions = simplifyDebts(members);

    const suggestedPayment = suggestedTransactions.find(
      (transaction) =>
        transaction.fromUser.toString() ===
          currentUser._id.toString() &&
        transaction.toUser.toString() === toUser.toString()
    );

    if (!suggestedPayment) {
      return res.status(400).json({
        success: false,
        message: "No pending payment is assigned to this user",
      });
    }

    // Pending settlements are already adjusted above.
    // Therefore, do NOT subtract pending requests again.
    const remainingAmount = suggestedPayment.amount;

    if (remainingAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "No remaining payment amount",
      });
    }

    if (settlementAmount > remainingAmount) {
      return res.status(400).json({
        success: false,
        message: `Maximum payable amount is ${remainingAmount} paise`,
      });
    }

    // 9. Validate payment proof
    const paymentProof = req.files?.paymentProof;

    if (!paymentProof) {
      return res.status(400).json({
        success: false,
        message: "Payment proof image is required",
      });
    }

    if (Array.isArray(paymentProof)) {
      return res.status(400).json({
        success: false,
        message: "Please upload only one payment proof image",
      });
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(paymentProof.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Only JPEG, PNG and WebP images are allowed",
      });
    }

    if (paymentProof.size > 5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: "Image size cannot exceed 5 MB",
      });
    }

    // 10. Upload payment proof to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(
      paymentProof.tempFilePath,
      {
        folder: "flatmate/settlement-proofs",
        resource_type: "image",
      }
    );

    uploadedPublicId = uploadResult.public_id;

    // 11. Create pending settlement
    const settlement = await Settlement.create({
      household: householdId,
      fromUser: currentUser._id,
      toUser: receiverMembership.user._id,
      amount: settlementAmount,
      method: "cash",
      status: "pending",

      paymentProof: {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      },

      month: new Date().toISOString().slice(0, 7),
      paidAt: new Date(),
      createdBy: currentUser._id,
    });

    // 12. Create notification and emit socket events
    try {
      const notification = await Notification.create({
        household: householdId,
        recipient: receiverMembership.user._id,
        type: "settlement_received",
        message: `${currentUser.name} has sent you a cash payment request of ₹${(
          settlementAmount / 100
        ).toFixed(2)}.`,
        link: "/balances",
      });

      const io = req.app.get("io");

      if (io) {
        // Notify receiver
        io.to(receiverMembership.user._id.toString()).emit(
          "newNotification",
          notification
        );

        io.to(receiverMembership.user._id.toString()).emit(
          "newSettlementRequest",
          {
            settlementId: settlement._id,
          }
        );

        // Refresh balances for both users
        io.to(currentUser._id.toString()).emit(
          "balanceUpdated"
        );

        io.to(receiverMembership.user._id.toString()).emit(
          "balanceUpdated"
        );
      }
    } catch (notificationError) {
      console.error(
        "Settlement notification error:",
        notificationError
      );
    }

    return res.status(201).json({
      success: true,
      message: "Cash settlement request sent successfully",
      settlement,
    });

  } catch (error) {
    // Cleanup uploaded image if settlement creation fails
    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId);
      } catch (cloudinaryError) {
        console.error(
          "Cloudinary cleanup error:",
          cloudinaryError
        );
      }
    }

    console.error("Create Cash Settlement:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create cash settlement",
    });
  }
};





const acceptCashSettlement = async (req, res) => {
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

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid settlement ID",
      });
    }

    // 2. Find settlement
    const settlement = await Settlement.findOne({
      _id: id,
      household: householdId,
    });

    if (!settlement) {
      return res.status(404).json({
        success: false,
        message: "Settlement not found",
      });
    }

    // 3. Only receiver can accept
    if (
      settlement.toUser.toString() !==
      currentUser._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the receiver can accept this settlement",
      });
    }

    if (settlement.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This settlement is no longer pending",
      });
    }

    // 4. Atomically confirm settlement
    const updatedSettlement = await Settlement.findOneAndUpdate(
      {
        _id: id,
        household: householdId,
        toUser: currentUser._id,
        status: "pending",
      },
      {
        $set: {
          status: "confirmed",
          confirmedAt: new Date(),
        },
      },
      {
        new: true,
      }
    );

    if (!updatedSettlement) {
      return res.status(409).json({
        success: false,
        message: "Settlement has already been processed",
      });
    }

    // 5. Create notification for payer and emit socket events
    try {
      const notification = await Notification.create({
        household: householdId,
        recipient: updatedSettlement.fromUser,
        type: "settlement_received",
        message: `${currentUser.name} has accepted your cash payment of ₹${(
          updatedSettlement.amount / 100
        ).toFixed(2)}.`,
        link: "/balances",
      });

      const io = req.app.get("io");

      if (io) {
        // Notify payer
        io.to(updatedSettlement.fromUser.toString()).emit(
          "newNotification",
          notification
        );

        // Inform payer that settlement is accepted
        io.to(updatedSettlement.fromUser.toString()).emit(
          "settlementAccepted",
          {
            settlementId: updatedSettlement._id,
            amount: updatedSettlement.amount,
            message: "Your cash payment has been accepted.",
          }
        );

        // Refresh balances for both users
        io.to(updatedSettlement.fromUser.toString()).emit(
          "balanceUpdated"
        );

        io.to(currentUser._id.toString()).emit(
          "balanceUpdated"
        );
      }
    } catch (notificationError) {
      console.error(
        "Accept notification error:",
        notificationError
      );
    }

    // 6. Send response
    return res.status(200).json({
      success: true,
      message: "Cash settlement accepted successfully",
      settlement: updatedSettlement,
    });

  } catch (error) {
    console.error("Accept Cash Settlement:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to accept settlement",
    });
  }
};



// REJECT CASH SETTLEMENT


const rejectCashSettlement = async (req, res) => {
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

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid settlement ID",
      });
    }

    // 2. Find settlement
    const settlement = await Settlement.findOne({
      _id: id,
      household: householdId,
    });

    if (!settlement) {
      return res.status(404).json({
        success: false,
        message: "Settlement not found",
      });
    }

    // 3. Only receiver can reject
    if (
      settlement.toUser.toString() !==
      currentUser._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the receiver can reject this settlement",
      });
    }

    if (settlement.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This settlement is no longer pending",
      });
    }

    // 4. Atomically reject settlement
    const updatedSettlement = await Settlement.findOneAndUpdate(
      {
        _id: id,
        household: householdId,
        toUser: currentUser._id,
        status: "pending",
      },
      {
        $set: {
          status: "rejected",
          rejectedAt: new Date(),
        },
      },
      {
        new: true,
      }
    );

    if (!updatedSettlement) {
      return res.status(409).json({
        success: false,
        message: "Settlement has already been processed",
      });
    }

    // 5. Notify payer and emit socket events
    try {
      const notification = await Notification.create({
        household: householdId,
        recipient: updatedSettlement.fromUser,
        type: "settlement_received",
        message: `${currentUser.name} has rejected your cash payment request of ₹${(
          updatedSettlement.amount / 100
        ).toFixed(2)}.`,
        link: "/balances",
      });

      const io = req.app.get("io");

      if (io) {
        // Notify payer
        io.to(updatedSettlement.fromUser.toString()).emit(
          "newNotification",
          notification
        );

        // Inform payer that request was rejected
        io.to(updatedSettlement.fromUser.toString()).emit(
          "settlementRejected",
          {
            settlementId: updatedSettlement._id,
            amount: updatedSettlement.amount,
            message: "Your cash payment request was rejected.",
          }
        );

        // Refresh balances for both users
        io.to(updatedSettlement.fromUser.toString()).emit(
          "balanceUpdated"
        );

        io.to(currentUser._id.toString()).emit(
          "balanceUpdated"
        );
      }
    } catch (notificationError) {
      console.error(
        "Reject notification error:",
        notificationError
      );
    }

    // 6. Send response
    return res.status(200).json({
      success: true,
      message: "Cash settlement rejected successfully",
      settlement: updatedSettlement,
    });

  } catch (error) {
    console.error("Reject Cash Settlement:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject settlement",
    });
  }
};



const getPendingCashRequests = async (req, res) => {
  try {
    // 1. Get logged-in user
    const currentUser = await User.findById(req.user.id);

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 2. Get active household
    const householdId = currentUser.lastActiveHousehold;

    if (!householdId) {
      return res.status(400).json({
        success: false,
        message: "No active household selected",
      });
    }

    // 3. Find pending cash requests received by current user
    const pendingRequests = await Settlement.find({
      household: householdId,
      toUser: currentUser._id,
      method: "cash",
      status: "pending",
    })
      .populate("fromUser", "name email avatar")
      .populate("toUser", "name email avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: pendingRequests.length,
      pendingRequests,
    });

  } catch (error) {
    console.error("Get Pending Cash Requests:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending cash requests",
    });
  }
};



module.exports = {
  createCashSettlement,
  acceptCashSettlement,
  rejectCashSettlement,
  getPendingCashRequests
};

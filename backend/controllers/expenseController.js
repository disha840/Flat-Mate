
const Expense = require("../models/Expense");
const User = require("../models/usermodel");
const Membership = require("../models/Membership");

// CREATE EXPENSE
const createExpense = async (req, res) => {
  try {
    const {
      title,
      amount,
      category,
      date,
      notes,
      paidBy,
      paymentMethod,
      paymentProof,
      splitType = "equal",
      splits,
    } = req.body;

    // Find logged-in user
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get selected household
    const householdId = user.lastActiveHousehold;

    if (!householdId) {
      return res.status(400).json({
        success: false,
        message: "Please select a household first",
      });
    }

    // Check logged-in user's membership
    const currentMembership = await Membership.findOne({
      user: user._id,
      household: householdId,
      status: "active",
    });

    if (!currentMembership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this household",
      });
    }

    // Basic validation
    if (
      !title ||
      amount == null ||
      !category ||
      !paidBy ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Convert rupees into paise
    const totalAmount = Math.round(Number(amount) * 100);

    if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid amount",
      });
    }

    if (!["equal", "exact"].includes(splitType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid split type",
      });
    }

    if (!Array.isArray(splits) || splits.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Select at least one member",
      });
    }

    // Check duplicate members
    const memberIds = splits.map((split) => String(split.user));

    if (new Set(memberIds).size !== memberIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate members are not allowed",
      });
    }

    // Check payer and selected members
    const allUserIds = [
      ...new Set([...memberIds, String(paidBy)]),
    ];

    const memberships = await Membership.find({
      household: householdId,
      user: { $in: allUserIds },
      status: "active",
    }).select("user");

    const activeMemberIds = memberships.map((item) =>
      String(item.user)
    );

    const allAreMembers = allUserIds.every((id) =>
      activeMemberIds.includes(id)
    );

    if (!allAreMembers) {
      return res.status(400).json({
        success: false,
        message: "Payer and selected members must belong to this household",
      });
    }

    // Calculate splits
    let finalSplits = [];

    if (splitType === "equal") {
      const memberCount = splits.length;

      const baseAmount = Math.floor(totalAmount / memberCount);
      const remainder = totalAmount % memberCount;

      finalSplits = splits.map((split, index) => ({
        user: split.user,
        amount: baseAmount + (index < remainder ? 1 : 0),
      }));
    } else {
      // Exact split
      finalSplits = splits.map((split) => ({
        user: split.user,
        amount: Math.round(Number(split.amount) * 100),
      }));

      const splitTotal = finalSplits.reduce(
        (sum, split) => sum + split.amount,
        0
      );

      const invalidAmount = finalSplits.some(
        (split) =>
          !Number.isSafeInteger(split.amount) ||
          split.amount < 0
      );

      if (invalidAmount || splitTotal !== totalAmount) {
        return res.status(400).json({
          success: false,
          message: "Total split must equal expense amount",
        });
      }
    }

    // Create expense
    const expense = await Expense.create({
      household: householdId,
      title,
      amount: totalAmount,
      category,
      date: date || Date.now(),
      notes,
      paidBy,
      paymentMethod,
      paymentProof,
      splitType,
      splits: finalSplits,
      createdBy: user._id,
    });

    const populatedExpense = await Expense.findById(expense._id)
      .populate("paidBy", "name email avatar")
      .populate("splits.user", "name email avatar")
      .populate("createdBy", "name");

    return res.status(201).json({
      success: true,
      message: "Expense created successfully",
      expense: populatedExpense,
    });

  } catch (error) {
    console.log("Create Expense Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating expense",
    });
  }
};


// GET ALL EXPENSES
const getExpenses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const householdId = user.lastActiveHousehold;

    if (!householdId) {
      return res.status(400).json({
        success: false,
        message: "Please select a household first",
      });
    }

    // Verify membership
    const membership = await Membership.findOne({
      user: user._id,
      household: householdId,
      status: "active",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this household",
      });
    }

    // Get household expenses
    const expenses = await Expense.find({
      household: householdId,
      isDeleted: false,
    })
      .populate("paidBy", "name email avatar")
      .populate("splits.user", "name email avatar")
      .populate("createdBy", "name")
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      message: "Expenses fetched successfully",
      expenses,
    });

  } catch (error) {
    console.log("Get Expenses Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching expenses",
    });
  }
};

const getHouseholdMembers = async (req, res) => {
  try {
    // Find logged-in user
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get selected household
    const householdId = user.lastActiveHousehold;

    if (!householdId) {
      return res.status(400).json({
        success: false,
        message: "Please select a household first",
      });
    }

    // Check user's membership
    const currentMembership = await Membership.findOne({
      user: user._id,
      household: householdId,
      status: "active",
    });

    if (!currentMembership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this household",
      });
    }

    // Get all active members of selected household
    const members = await Membership.find({
      household: householdId,
      status: "active",
    })
      .populate("user", "name email avatar")
      .select("user role");

    return res.status(200).json({
      success: true,
      message: "Household members fetched successfully",
      members,
    });

  } catch (error) {
    console.log("Get Household Members Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const householdId = user.lastActiveHousehold;

    if (!householdId) {
      return res.status(400).json({
        success: false,
        message: "Please select a household first",
      });
    }

    // Verify active membership
    const membership = await Membership.findOne({
      user: user._id,
      household: householdId,
      status: "active",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this household",
      });
    }

    // Find expense in current household
    const expense = await Expense.findOne({
      _id: id,
      household: householdId,
      isDeleted: false,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    // Soft delete
    expense.isDeleted = true;
    await expense.save();

    return res.status(200).json({
      success: true,
      message: "Expense deleted successfully",
    });

  } catch (error) {
    console.log("Delete Expense Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting expense",
    });
  }
};



// EXPORT CONTROLLERS
module.exports = {
  createExpense,
  getExpenses,
  getHouseholdMembers,
  deleteExpense
};

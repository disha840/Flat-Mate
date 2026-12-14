
const mongoose = require("mongoose");

const User = require("../models/usermodel");
const Membership = require("../models/Membership");
const Chore = require("../models/Chores");
const Notification = require("../models/Notifications");

// Get active household and membership
const getCurrentMembership = async (userId) => {
  const user = await User.findById(userId);

  if (!user || !user.lastActiveHousehold) {
    return {
      error: "No active household selected",
      status: 400,
    };
  }

  const membership = await Membership.findOne({
    household: user.lastActiveHousehold,
    user: userId,
    status: "active",
  });

  if (!membership) {
    return {
      error: "You are not an active member of this household",
      status: 403,
    };
  }

  return {
    user,
    membership,
    householdId: user.lastActiveHousehold,
  };
};

// Check whether users belong to the household
const validateHouseholdUsers = async (householdId, userIds) => {
  const uniqueIds = [
    ...new Set(
      userIds
        .filter(Boolean)
        .map((id) => id.toString())
    ),
  ];

  if (
    uniqueIds.some(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    )
  ) {
    return false;
  }

  if (uniqueIds.length === 0) return true;

  const memberships = await Membership.find({
    household: householdId,
    user: { $in: uniqueIds },
    status: "active",
  }).select("user");

  return memberships.length === uniqueIds.length;
};

// Send chore assignment notification
const sendChoreNotification = async ({
  req,
  householdId,
  recipientId,
  message,
}) => {
  const notification = await Notification.create({
    household: householdId,
    recipient: recipientId,
    type: "chore_assigned",
    message,
    link: "/chores",
  });

  const io = req.app.get("io");

  if (io) {
    io.to(recipientId.toString()).emit(
      "newNotification",
      notification
    );
  }

  return notification;
};

// GET ALL CHORES
const getChores = async (req, res) => {
  try {
    const result = await getCurrentMembership(req.user.id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const { householdId } = result;

    // Mark pending chores overdue
    await Chore.updateMany(
      {
        household: householdId,
        status: "pending",
        dueDate: { $lt: new Date() },
      },
      {
        $set: { status: "overdue" },
      }
    );

    const chores = await Chore.find({
      household: householdId,
    })
      .populate("assignedTo", "name email avatar")
      .populate("rotation", "name email avatar")
      .populate("lastCompletedBy", "name email avatar")
      .populate("createdBy", "name email avatar")
      .sort({ dueDate: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: chores.length,
      chores,
    });
  } catch (error) {
    console.error("Get Chores Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chores",
    });
  }
};

// CREATE CHORE
// Permission will be checked by middleware

const createChore = async (req, res) => {
  try {
    const result = await getCurrentMembership(req.user.id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const { user, householdId } = result;

    const {
      title,
      description,
      assignedTo,
      rotation,
      frequency,
      dueDate,
    } = req.body;

    if (!title || !title.trim() || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Title and due date are required",
      });
    }

    const validFrequencies = [
      "once",
      "daily",
      "weekly",
      "monthly",
    ];

    const selectedFrequency = frequency || "once";

    if (!validFrequencies.includes(selectedFrequency)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chore frequency",
      });
    }

    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid chore due date",
      });
    }

    const rotationIds = Array.isArray(rotation)
      ? rotation.map((id) => id.toString())
      : [];

    // Recurring chores require at least two members
    if (
      selectedFrequency !== "once" &&
      rotationIds.length < 2
    ) {
      return res.status(400).json({
        success: false,
        message: "At least two rotation members are required",
      });
    }

    // Prevent duplicate rotation members
    if (new Set(rotationIds).size !== rotationIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate rotation members are not allowed",
      });
    }

    // First rotation member must be assigned first
    if (
      selectedFrequency !== "once" &&
      (
        !assignedTo ||
        rotationIds[0] !== assignedTo.toString()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Assigned member must be the first rotation member",
      });
    }

    const userIdsToValidate = [
      assignedTo,
      ...rotationIds,
    ].filter(Boolean);

    const validUsers = await validateHouseholdUsers(
      householdId,
      userIdsToValidate
    );

    if (!validUsers) {
      return res.status(400).json({
        success: false,
        message: "Assigned users must belong to this household",
      });
    }

    const chore = await Chore.create({
      household: householdId,
      title: title.trim(),
      description: description || "",
      assignedTo: assignedTo || null,
      rotation: rotationIds,
      frequency: selectedFrequency,
      dueDate: parsedDueDate,
      status: "pending",
      createdBy: user._id,
    });

    // Notify initially assigned member
    if (assignedTo) {
      await sendChoreNotification({
        req,
        householdId,
        recipientId: assignedTo,
        message: `You have been assigned a new chore: ${chore.title}`,
      });
    }

    const populatedChore = await Chore.findById(chore._id)
      .populate("assignedTo", "name email avatar")
      .populate("rotation", "name email avatar")
      .populate("createdBy", "name email avatar");

    console.log("Created Chore Rotation:", {
      title: chore.title,
      assignedTo: chore.assignedTo,
      rotation: chore.rotation,
      frequency: chore.frequency,
      dueDate: chore.dueDate,
    });

    return res.status(201).json({
      success: true,
      message: "Chore created successfully",
      chore: populatedChore,
    });

  } catch (error) {
    console.error("Create Chore Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create chore",
    });
  }
};


// UPDATE CHORE
// Permission will be checked by middleware
const updateChore = async (req, res) => {
  try {
    const result = await getCurrentMembership(req.user.id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const { householdId } = result;

    const chore = await Chore.findOne({
      _id: req.params.id,
      household: householdId,
    });

    if (!chore) {
      return res.status(404).json({
        success: false,
        message: "Chore not found",
      });
    }

    const {
      title,
      description,
      assignedTo,
      rotation,
      frequency,
      dueDate,
    } = req.body;

    const previousAssignedTo =
      chore.assignedTo?.toString();

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty",
        });
      }

      chore.title = title.trim();
    }

    if (description !== undefined) {
      chore.description = description;
    }

    if (frequency !== undefined) {
      const validFrequencies = [
        "once",
        "daily",
        "weekly",
        "monthly",
      ];

      if (!validFrequencies.includes(frequency)) {
        return res.status(400).json({
          success: false,
          message: "Invalid chore frequency",
        });
      }

      chore.frequency = frequency;
    }

    if (dueDate !== undefined) {
      const parsedDueDate = new Date(dueDate);

      if (Number.isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid due date",
        });
      }

      chore.dueDate = parsedDueDate;

      if (chore.status === "overdue") {
        chore.status = "pending";
      }
    }

    if (assignedTo !== undefined) {
      chore.assignedTo = assignedTo || null;
    }

    if (rotation !== undefined) {
      if (!Array.isArray(rotation)) {
        return res.status(400).json({
          success: false,
          message: "Rotation must be an array",
        });
      }

      chore.rotation = rotation;
    }

    const validUsers = await validateHouseholdUsers(
      householdId,
      [
        chore.assignedTo,
        ...chore.rotation,
      ]
    );

    if (!validUsers) {
      return res.status(400).json({
        success: false,
        message: "Assigned users must belong to this household",
      });
    }

    await chore.save();

    const newAssignedTo =
      chore.assignedTo?.toString();

    // Notify only when assigned user changes
    if (
      newAssignedTo &&
      newAssignedTo !== previousAssignedTo
    ) {
      await sendChoreNotification({
        req,
        householdId,
        recipientId: newAssignedTo,
        message: `You have been assigned a chore: ${chore.title}`,
      });
    }

    const updatedChore = await Chore.findById(chore._id)
      .populate("assignedTo", "name email avatar")
      .populate("rotation", "name email avatar")
      .populate("lastCompletedBy", "name email avatar")
      .populate("createdBy", "name email avatar");

    return res.status(200).json({
      success: true,
      message: "Chore updated successfully",
      chore: updatedChore,
    });
  } catch (error) {
    console.error("Update Chore Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update chore",
    });
  }
};

// Calculate next monthly date without month overflow
const addOneMonth = (date) => {
  const nextDate = new Date(date);

  const originalDay = nextDate.getDate();

  const isLastDayOfMonth =
    originalDay ===
    new Date(
      nextDate.getFullYear(),
      nextDate.getMonth() + 1,
      0
    ).getDate();

  nextDate.setDate(1);
  nextDate.setMonth(nextDate.getMonth() + 1);

  const lastDayOfNextMonth = new Date(
    nextDate.getFullYear(),
    nextDate.getMonth() + 1,
    0
  ).getDate();

  nextDate.setDate(
    isLastDayOfMonth
      ? lastDayOfNextMonth
      : Math.min(originalDay, lastDayOfNextMonth)
  );

  return nextDate;
};

// Calculate next due date for recurring chores
const getNextDueDate = (currentDueDate, frequency) => {
  let nextDate = new Date(currentDueDate);

  const now = new Date();

  const moveNext = () => {
    if (frequency === "daily") {
      nextDate.setDate(nextDate.getDate() + 1);
    } else if (frequency === "weekly") {
      nextDate.setDate(nextDate.getDate() + 7);
    } else if (frequency === "monthly") {
      nextDate = addOneMonth(nextDate);
    }
  };

  moveNext();

  // Skip past occurrences if completed late
  while (nextDate <= now) {
    moveNext();
  }

  return nextDate;
};

// COMPLETE CHORE
// Only the assigned member can complete their chore


const completeChore = async (req, res) => {
  try {
    const result = await getCurrentMembership(req.user.id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const { user, householdId } = result;

    const chore = await Chore.findOne({
      _id: req.params.id,
      household: householdId,
    });

    if (!chore) {
      return res.status(404).json({
        success: false,
        message: "Chore not found",
      });
    }

    // Only assigned member can complete the chore
    if (
      !chore.assignedTo ||
      chore.assignedTo.toString() !== user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only complete chores assigned to you",
      });
    }

    if (!["pending", "overdue"].includes(chore.status)) {
      return res.status(400).json({
        success: false,
        message: "This chore is already completed",
      });
    }

    chore.lastCompletedBy = user._id;

    // RECURRING CHORE
    if (chore.frequency !== "once") {

      // Validate rotation
      if (chore.rotation.length < 2) {
        return res.status(400).json({
          success: false,
          message: "At least two rotation members are required",
        });
      }

      const rotationIds = chore.rotation.map((id) =>
        id.toString()
      );

      // Find currently assigned member in rotation
      const currentAssignedId = chore.assignedTo.toString();

      const currentIndex = rotationIds.indexOf(
        currentAssignedId
      );

      // Do not silently assign the first member again
      if (currentIndex === -1) {
        return res.status(400).json({
          success: false,
          message: "Currently assigned member is missing from rotation",
        });
      }

      // Calculate next member
      const nextIndex =
        (currentIndex + 1) % rotationIds.length;

      const nextMemberId = chore.rotation[nextIndex];

      // Calculate next due date
      chore.dueDate = getNextDueDate(
        chore.dueDate,
        chore.frequency
      );

      // Keep completed until next due date
      chore.status = "completed";

      // Assign next member
      chore.assignedTo = nextMemberId;

    } else {
      chore.status = "completed";
    }

    await chore.save();

    const updatedChore = await Chore.findById(chore._id)
      .populate("assignedTo", "name email avatar")
      .populate("rotation", "name email avatar")
      .populate("lastCompletedBy", "name email avatar")
      .populate("createdBy", "name email avatar");

    // Notify next assigned member
    if (
      chore.frequency !== "once" &&
      chore.assignedTo &&
      chore.assignedTo.toString() !== user._id.toString()
    ) {
      await sendChoreNotification({
        req,
        householdId,
        recipientId: chore.assignedTo,
        message: `You are next in the chore rotation: ${chore.title}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chore completed successfully",
      chore: updatedChore,
    });

  } catch (error) {
    console.error("Complete Chore Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to complete chore",
    });
  }
};



// DELETE CHORE
// Permission will be checked by middleware
const deleteChore = async (req, res) => {
  try {
    const result = await getCurrentMembership(req.user.id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const { householdId } = result;

    const chore = await Chore.findOneAndDelete({
      _id: req.params.id,
      household: householdId,
    });

    if (!chore) {
      return res.status(404).json({
        success: false,
        message: "Chore not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chore deleted successfully",
    });
  } catch (error) {
    console.error("Delete Chore Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete chore",
    });
  }
};

module.exports = {
  getChores,
  createChore,
  updateChore,
  completeChore,
  deleteChore,
};

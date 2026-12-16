

const mongoose = require("mongoose");
const crypto = require("crypto");
const Chore=require("../models/Chores")
const Settlement=require("../models/Settlement")
const HouseholdInvitation=require("../models/Invitation")
const permissions = require("../utils/userPermissions");
const Expense=require("../models/Expense")
const Household = require("../models/Household");
const Notification=require("../models/Notifications")
const Membership = require("../models/Membership");
const User=require("../models/usermodel")

// Generate unique household code
const generateHouseCode = async () => {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  let houseCode;
  let exists = true;

  while (exists) {
    let code = "";

    for (let i = 0; i < 6; i++) {
      code += characters[crypto.randomInt(characters.length)];
    }

    houseCode = `FLAT-${code}`;

    exists = await Household.exists({ houseCode });
  }

  return houseCode;
};

// Create Household
const createHousehold = async (req, res) => {
  try {
    const { name, address } = req.body;
    const userId = req.user.id;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Household name is required",
      });
    }

    const houseCode = await generateHouseCode();

    const session = await mongoose.startSession();

    let createdHousehold;
    let createdMembership;

    try {
      await session.withTransaction(async () => {
        // Create Household
        const [household] = await Household.create(
          [
            {
              name: name.trim(),
              address: address?.trim() || "",
              owner: userId,
              houseCode,
            },
          ],
          { session }
        );

        // Create Admin Membership
        const [membership] = await Membership.create(
          [
            {
              household: household._id,
              user: userId,
              role: "admin",
              status: "active",
            },
          ],
          { session }
        );

        createdHousehold = household;
        createdMembership = membership;
      });
    } finally {
      await session.endSession();
    }

    return res.status(201).json({
      success: true,
      message: "Household created successfully",
      data: {
        household: createdHousehold,
        membership: createdMembership,
      },
    });
  } catch (error) {
    console.error("Create Household Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Household or membership already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create household",
    });
  }
};

// Join Household
const joinHousehold = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { houseCode } = req.body;
    const userId = req.user.id;

    // Validate household code
    if (
      !houseCode ||
      typeof houseCode !== "string" ||
      !houseCode.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Household code is required",
      });
    }

    // Find Household
    const household = await Household.findOne({
      houseCode: houseCode.trim().toUpperCase(),
      status: "active",
    });

    if (!household) {
      return res.status(404).json({
        success: false,
        message: "Household not found or is no longer active",
      });
    }

    let joinedMembership;
    let rejoined = false;

    await session.withTransaction(async () => {
      // Check existing membership in this household
      const existingMembership = await Membership.findOne({
        household: household._id,
        user: userId,
      }).session(session);

      // Already active in this household
      if (existingMembership?.status === "active") {
        const error = new Error(
          "You are already a member of this household"
        );
        error.statusCode = 409;
        throw error;
      }

      // Previously removed member
      if (existingMembership?.status === "removed") {
        const error = new Error(
          "You cannot rejoin this household. Please contact the admin."
        );
        error.statusCode = 403;
        throw error;
      }

      // Previously left member: Reactivate membership
      if (existingMembership?.status === "left") {
        existingMembership.status = "active";
        existingMembership.joinedAt = new Date();
        existingMembership.leftAt = null;
        existingMembership.removedBy = null;

        await existingMembership.save({ session });

        joinedMembership = existingMembership;
        rejoined = true;
      } else {
        // First-time joining
        const [membership] = await Membership.create(
          [
            {
              household: household._id,
              user: userId,
              role: "member",
              status: "active",
            },
          ],
          { session }
        );

        joinedMembership = membership;
      }
    });

    return res.status(200).json({
      success: true,
      message: rejoined
        ? "You have rejoined the household successfully"
        : "You have joined the household successfully",
      data: {
        household,
        membership: joinedMembership,
      },
    });
  } catch (error) {
    console.error("Join Household Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Membership already exists",
      });
    }

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to join household",
    });
  } finally {
    await session.endSession();
  }
};


const getMyHouseholds = async (req, res) => {
  try {
    const userId = req.user.id;

    const memberships = await Membership.find({
      user: userId,
      status: "active",
    })
      .populate({
        path: "household",
        match: { status: "active" },
        select: "name address currency owner houseCode status createdAt",
      })
      .select("household role joinedAt");

    // Remove archived or unavailable households
    const households = memberships
      .filter((item) => item.household)
      .map((item) => ({
        _id: item.household._id,
        name: item.household.name,
        address: item.household.address,
        currency: item.household.currency,
        houseCode: item.household.houseCode,
        owner: item.household.owner,
        role: item.role,
        joinedAt: item.joinedAt,
      }));

    return res.status(200).json({
      success: true,
      count: households.length,
      households,
    });
  } catch (error) {
    console.error("Get My Households Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch households",
    });
  }
};



const enterHousehold = async (req, res) => {
  try {
    const { householdId } = req.params;
    const userId = req.user.id;

    // Validate household ID
    if (!mongoose.Types.ObjectId.isValid(householdId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid household ID",
      });
    }

    // Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if user is already inside another household
    if (
      user.lastActiveHousehold &&
      user.lastActiveHousehold.toString() !== householdId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Please exit your current household before entering another household.",
      });
    }

    // Find active household
    const household = await Household.findOne({
      _id: householdId,
      status: "active",
    });

    if (!household) {
      return res.status(404).json({
        success: false,
        message: "Household not found or inactive",
      });
    }

    // Verify user's active membership
    const membership = await Membership.findOne({
      user: userId,
      household: householdId,
      status: "active",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this household",
      });
    }

    // Update last active household
    await User.findByIdAndUpdate(
      userId,
      {
        lastActiveHousehold: householdId,
      }
    );
    
      const userPermissions = permissions[membership.role] || [];


    return res.status(200).json({
      success: true,
      message: "Household entered successfully",
      currentHousehold: {
       _id: household._id,
    name: household.name,
    address: household.address,
    currency: household.currency,
    houseCode: household.houseCode,
    role: membership.role,
    permissions: userPermissions,
    joinedAt: membership.joinedAt
      },
    });

  } catch (error) {
    console.log("Enter household error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getCurrentHousehold = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId)
      .select("lastActiveHousehold");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.lastActiveHousehold) {
      return res.status(200).json({
        success: true,
        currentHousehold: null,
        message: "No active household selected",
      });
    }

    const membership = await Membership.findOne({
      user: userId,
      household: user.lastActiveHousehold,
      status: "active",
    }).populate({
      path: "household",
      match: { status: "active" },
      select: "name address currency houseCode owner status createdAt",
    });

    if (!membership || !membership.household) {
      await User.findByIdAndUpdate(userId, {
        lastActiveHousehold: null,
      });

      return res.status(200).json({
        success: true,
        currentHousehold: null,
        message: "No valid active household found",
      });
    }

    // Get permissions according to membership role
    const userPermissions = permissions[membership.role] || [];

    return res.status(200).json({
      success: true,
      currentHousehold: {
        ...membership.household.toObject(),
        role: membership.role,
        permissions: userPermissions,
        joinedAt: membership.joinedAt,
      },
    });

  } catch (error) {
    console.log("Get current household error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const exitHousehold = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find user
    const user = await User.findById(userId)
      .select("lastActiveHousehold");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check whether user has entered any household
    if (!user.lastActiveHousehold) {
      return res.status(400).json({
        success: false,
        message: "You are not currently in any household",
      });
    }

    // Clear last active household
    await User.findByIdAndUpdate(userId, {
      lastActiveHousehold: null,
    });

    return res.status(200).json({
      success: true,
      message: "Exited household successfully",
    });

  } catch (error) {
    console.log("Exit household error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};




const getHouseholdMembers = async (req, res) => {
  try {
    // 1. Get logged-in user
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 2. Get current household
    const householdId = user.lastActiveHousehold;

    if (!householdId) {
      return res.status(400).json({
        success: false,
        message: "No active household found",
      });
    }

    // 3. Find all active members of this household
    const memberships = await Membership.find({
      household: householdId,
      status: "active",
    }).populate(
      "user",
      "name email phone avatar upiId"
    );

    // 4. Extract members
    const members = memberships
      .filter((membership) => membership.user)
      .map((membership) => ({
        _id: membership.user._id,
        name: membership.user.name,
        email: membership.user.email,
        phone: membership.user.phone,
        avatar: membership.user.avatar,
        upiId: membership.user.upiId,
        role: membership.role,
      }));

    return res.status(200).json({
      success: true,
      totalMembers: members.length,
      members,
    });

  } catch (error) {
    console.log("Get Household Members Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};




// 1. GET ALL HOUSEHOLDS
const getAllHouseholds = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const [households, total] = await Promise.all([
      Household.find()
        .populate("owner", "name email phone")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Household.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      households,
    });
  } catch (error) {
    console.error("Get All Households Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch households",
    });
  }
};


// 2. GET SINGLE HOUSEHOLD
const getHouseholdById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid household ID",
      });
    }

    const household = await Household.findById(id)
      .populate("owner", "name email phone avatar");

    if (!household) {
      return res.status(404).json({
        success: false,
        message: "Household not found",
      });
    }

    return res.status(200).json({
      success: true,
      household,
    });
  } catch (error) {
    console.error("Get Household Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch household",
    });
  }
};


// 3. UPDATE HOUSEHOLD
const updateHousehold = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid household ID",
      });
    }

    const allowedFields = [
      "name",
      "address",
      "currency",
      "owner",
      "settings",
      "status",
      "archivedReason",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (
      updateData.owner &&
      !mongoose.Types.ObjectId.isValid(updateData.owner)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID",
      });
    }

    if (
      updateData.status &&
      !["active", "archived"].includes(updateData.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid household status",
      });
    }

    const household = await Household.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    ).populate("owner", "name email phone avatar");

    if (!household) {
      return res.status(404).json({
        success: false,
        message: "Household not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Household updated successfully",
      household,
    });
  } catch (error) {
    console.error("Update Household Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update household",
    });
  }
};


// 4. DELETE HOUSEHOLD
const deleteHousehold = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid household ID",
      });
    }

    const household = await Household.findByIdAndDelete(id);

    if (!household) {
      return res.status(404).json({
        success: false,
        message: "Household not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Household deleted successfully",
    });
  } catch (error) {
    console.error("Delete Household Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete household",
    });
  }
};


// 5. SEARCH HOUSEHOLDS
const searchHouseholds = async (req, res) => {
  try {
    const { q, status } = req.query;

    const filter = {};

    if (q && q.trim()) {
      const searchRegex = new RegExp(
        q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { address: searchRegex },
        { houseCode: searchRegex },
      ];
    }

    if (status && ["active", "archived"].includes(status)) {
      filter.status = status;
    }

    const households = await Household.find(filter)
      .populate("owner", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: households.length,
      households,
    });
  } catch (error) {
    console.error("Search Households Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search households",
    });
  }
};


const deleteadminHousehold = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const userId = req.user.id;

    // 1. Find logged-in user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 2. Get household ID from lastActiveHousehold
    const householdId = user.lastActiveHousehold;

    if (!householdId) {
      return res.status(400).json({
        success: false,
        message: "No active household found",
      });
    }

    await session.withTransaction(async () => {

      // 3. Find household
      const household = await Household.findById(householdId)
        .session(session);

      if (!household) {
        throw new Error("HOUSEHOLD_NOT_FOUND");
      }

      // 4. Check household ownership
      if (household.owner.toString() !== userId.toString()) {
        throw new Error("NOT_HOUSEHOLD_OWNER");
      }

      // 5. Check active admin membership
      const adminMembership = await Membership.findOne({
        household: householdId,
        user: userId,
        role: "admin",
        status: "active",
      }).session(session);

      if (!adminMembership) {
        throw new Error("NOT_HOUSEHOLD_ADMIN");
      }

      // 6. Delete all household memberships
      await Membership.deleteMany(
        { household: householdId },
        { session }
      );

      // 7. Delete all household-related data
      await Promise.all([
        Expense.deleteMany({ household: householdId }, { session }),

        Chore.deleteMany({ household: householdId }, { session }),

        Settlement.deleteMany({ household: householdId }, { session }),

        HouseholdInvitation.deleteMany({ household: householdId }, { session }),

        Notification.deleteMany({ household: householdId }, { session }),
      ]);

      // 8. Delete household
      await Household.deleteOne(
        { _id: householdId },
        { session }
      );

      // 9. Clear lastActiveHousehold of all affected users
      await User.updateMany(
        { lastActiveHousehold: householdId },
        {
          $set: {
            lastActiveHousehold: null,
          },
        },
        { session }
      );
    });

    return res.status(200).json({
      success: true,
      message: "Household deleted successfully along with all its members and related data",
    });

  } catch (error) {
    console.error("Delete Household Error:", error);

    if (error.message === "HOUSEHOLD_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Household not found",
      });
    }

    if (
      error.message === "NOT_HOUSEHOLD_OWNER" ||
      error.message === "NOT_HOUSEHOLD_ADMIN"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the household admin can delete this household",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete household",
    });

  } finally {
    await session.endSession();
  }
};






module.exports = {
  createHousehold,
  joinHousehold,
  getMyHouseholds,
  enterHousehold,
  getCurrentHousehold,
  exitHousehold,
  getHouseholdMembers,
  getAllHouseholds,
  getHouseholdById,
  updateHousehold,
  deleteHousehold,
  searchHouseholds,
  deleteadminHousehold
};

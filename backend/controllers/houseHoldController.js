

const mongoose = require("mongoose");
const crypto = require("crypto");

const Household = require("../models/Household");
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
        joinedAt: membership.joinedAt,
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

    // Get user's last active household ID
    const user = await User.findById(userId)
      .select("lastActiveHousehold");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // User has not entered any household yet
    if (!user.lastActiveHousehold) {
      return res.status(200).json({
        success: true,
        currentHousehold: null,
        message: "No active household selected",
      });
    }

    // Verify membership and fetch household
    const membership = await Membership.findOne({
      user: userId,
      household: user.lastActiveHousehold,
      status: "active",
    }).populate({
      path: "household",
      match: { status: "active" },
      select: "name address currency houseCode owner status createdAt",
    });

    // Membership invalid or household inactive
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

    return res.status(200).json({
      success: true,
      currentHousehold: {
        ...membership.household.toObject(),
        role: membership.role,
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

module.exports = {
  createHousehold,
  joinHousehold,
  getMyHouseholds,
  enterHousehold,
  getCurrentHousehold,
  exitHousehold,
  getHouseholdMembers
};

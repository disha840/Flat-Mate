
const User = require("../models/usermodel");

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password -resetPasswordOTP -resetPasswordOTPExpires -isResetOTPVerified")
      .populate("lastActiveHousehold", "name houseCode")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalUsers: users.length,
      users,
    });

  } catch (error) {
    console.log("Get All Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};


// GET SINGLE USER INFORMATION
const getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select("-password -resetPasswordOTP -resetPasswordOTPExpires -isResetOTPVerified")
      .populate("lastActiveHousehold", "name houseCode");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    console.log("Get User Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user details",
    });
  }
};


// EDIT USER
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      email,
      phone,
      upiId,
      platformRole,
      accountStatus,
      suspendedReason,
    } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (email) {
      const existingUser = await User.findOne({
        email: email.toLowerCase().trim(),
        _id: { $ne: id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (upiId !== undefined) user.upiId = upiId;
    if (platformRole !== undefined) user.platformRole = platformRole;
    if (accountStatus !== undefined) user.accountStatus = accountStatus;
    if (suspendedReason !== undefined) {
      user.suspendedReason = suspendedReason;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: await User.findById(id)
        .select("-password -resetPasswordOTP -resetPasswordOTPExpires -isResetOTPVerified")
        .populate("lastActiveHousehold", "name houseCode"),
    });

  } catch (error) {
    console.log("Update User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};


// DELETE USER
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });

  } catch (error) {
    console.log("Delete User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
};


module.exports = {
  getAllUsers,
  getUserDetails,
  updateUser,
  deleteUser,
};

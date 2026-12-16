
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    googleId: {
  type: String,
  unique: true,
  sparse: true,
  default: undefined,
},

    password: {
      type: String,
      required: false,
    },

    phone: {
      type: String,
      default: "",
    },

    avatar: {
      type: String,
      default: "",
    },

    upiId: {
      type: String,
      default: "",
    },

    platformRole: {
      type: String,
      enum: ["user", "superadmin"],
      default: "user",
    },

    accountStatus: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    suspendedReason: {
      type: String,
      default: "",
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

      lastActiveHousehold: {
       type: mongoose.Schema.Types.ObjectId,
      ref: "Household",
        default: null,
       },

    // Password Reset OTP
    resetPasswordOTP: {
      type: String,
      default: null,
    },

    resetPasswordOTPExpires: {
      type: Date,
      default: null,
    },
  

    isResetOTPVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

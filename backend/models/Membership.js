const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema(
  {
    household: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Household",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      enum: ["admin", "member"],
      default: "member",
    },

    status: {
      type: String,
      enum: ["active", "left", "removed"],
      default: "active",
    },

    removedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },

    leftAt: {
      type: Date,
      default: null,
    },

    streak: {
      current: {
        type: Number,
        default: 0,
      },

      best: {
        type: Number,
        default: 0,
      },
    },
  },
  { timestamps: true }
);

// Same user cannot have duplicate membership records for one household
membershipSchema.index(
  { household: 1, user: 1 },
  { unique: true }
);

module.exports = mongoose.model("Membership", membershipSchema);

const mongoose = require("mongoose");

const householdSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      default: "",
    },

    currency: {
      type: String,
      default: "INR",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    houseCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    codeGeneratedAt: {
      type: Date,
      default: Date.now,
    },

    settings: {
      allowMemberExpenseDelete: {
        type: Boolean,
        default: true,
      },

      settlementConfirmationRequired: {
        type: Boolean,
        default: true,
      },
    },

    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
    },

    archivedReason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Household", householdSchema);
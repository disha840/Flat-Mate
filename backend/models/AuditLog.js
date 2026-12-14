const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    scope: {
      type: String,
      enum: ["platform", "household"],
      required: true,
    },

    household: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Household",
      default: null,
    },

    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    action: {
      type: String,
      required: true,
    },

    targetType: {
      type: String,
      enum: ["User", "Household"],
      required: true,
    },

    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

auditLogSchema.index({ scope: 1, household: 1, createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
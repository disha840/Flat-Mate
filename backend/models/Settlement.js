
const mongoose = require("mongoose");

const settlementSchema = new mongoose.Schema(
  {
    household: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Household",
      required: true,
    },

    fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    toUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      validate: {
        validator: function (value) {
          return value.toString() !== this.fromUser.toString();
        },
        message: "Payer and receiver cannot be the same user.",
      },
    },

    // Amount is stored in paise (₹100 = 10000)
    amount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Amount must be a valid integer in paise.",
      },
    },

    method: {
      type: String,
      enum: ["cash", "upi", "bank", "other"],
      default: "upi",
    },

    status: {
      type: String,
      enum: [
        "pending",
        "paid",
        "confirmed",
        "rejected",
        "disputed",
        "cancelled",
      ],
      default: "pending",
    },

    paymentProof: {
      url: {
        type: String,
        default: null,
      },
      publicId: {
        type: String,
        default: null,
      },
    },

    month: {
      type: String,
      required: true,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    confirmedAt: {
      type: Date,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Household-wise settlement history
settlementSchema.index({ household: 1, month: 1 });

// Receiver's pending payment requests
settlementSchema.index({ household: 1, toUser: 1, status: 1 });

// Payer's pending requests
settlementSchema.index({
  household: 1,
  fromUser: 1,
  toUser: 1,
  status: 1,
});

module.exports = mongoose.model("Settlement", settlementSchema);

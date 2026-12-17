
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    household: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Household",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Amount in paise (₹100 = 10000)
    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    category: {
      type: String,
      enum: [
        "rent",
        "electricity",
        "water",
        "internet",
        "grocery",
        "food",
        "cleaning",
        "maintenance",
        "other",
      ],
      required: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
    isDeleted: {
  type: Boolean,
  default: false,
},

    // Person who actually paid
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    paymentMethod: {
      type: String,
      enum: ["upi", "cash", "bank", "card", "other"],
      required: true,
    },

    // Bill / payment screenshot
    paymentProof: {
      url: {
        type: String,
        default: null,
      },
      publicId: {
        type: String,
        default: null,
      },
      fileType: {
        type: String,
        enum: ["image", "pdf"],
        default: null,
      },
    },

    // Equal or custom split
    splitType: {
      type: String,
      enum: ["equal", "exact"],
      default: "equal",
    },

    // Members among whom expense is divided
    splits: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        amount: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Get household expenses by date
expenseSchema.index({ household: 1, date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);

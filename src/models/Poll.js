//src/models/Poll.js

import mongoose from "mongoose";

const optionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: false,
    },
    url: {
      type: String,
      required: false,
    },
    order: {
      type: Number,
      default: 1,
    },
  },
  {
    _id: true,
  },
);

const pollSchema = new mongoose.Schema(
  {
    publishId: {
      type: String,
      unique: true,
      required: true,
      default: () => require("crypto").randomBytes(9).toString("hex"),
      immutable: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: false,
    },

    fontColor: {
      type: String,
      trim: true,
      default: "#FFFFFF",
    },

    bgColor: {
      type: String,
      trim: true,
      default: "#2563EB",
    },

    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
      required: true,
    },

    options: {
      type: [optionSchema],
      validate: {
        validator: (options) => options.length >= 2,
        message: "A poll must have at least 2 options",
      },
    },

    expiresAt: {
      type: Date,
      default: null,
      required: false,
    },

    pollType: {
      type: String,
      enum: ["email", "ip"],
      required: true,
      default: "ip",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    pollMode: {
      type: String,
      enum: ["poll", "qa"],
      default: "poll",
    },

    seoKeywords: {
      type: [String],
      default: [],
    },

    qaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QA",
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

pollSchema.index({
  categoryId: 1,
  isActive: 1,
  pollMode: 1,
  visibility: 1,
  expiresAt: 1,
});

pollSchema.pre("save", function () {
  if (this.isNew || this.isModified("options")) {
    this.options.forEach((option, index) => {
      if (!option.order) {
        option.order = index + 1;
      }
    });
  }
});

const Poll = mongoose.models.Poll || mongoose.model("Poll", pollSchema);

export default Poll;

//src/models/Category.js

import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    index: {
      type: Number,
      unique: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

categorySchema.pre("save", async function () {
  if (this.isNew) {
    const lastCategory = await mongoose
      .model("Category")
      .findOne()
      .sort({ index: -1 });

    this.index = lastCategory
      ? lastCategory.index + 1
      : 1;
  }
});

categorySchema.index({
  isActive: 1,
  index: 1,
});

const Category =
  mongoose.models.Category ||
  mongoose.model("Category", categorySchema);

export default Category;
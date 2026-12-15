//src/services/category.service.js

import Category from "@/models/Category";

// Escape special regex characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Custom error helper
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Create Category
export const createCategory = async (data) => {
  const name = data.name.trim();

  // Check duplicate category name
  const existingCategory = await Category.findOne({
    name: {
      $regex: `^${escapeRegex(name)}$`,
      $options: "i",
    },
  });

  if (existingCategory) {
    throw createError("Category name already exists", 409);
  }

  const category = await Category.create({
    name,
  });

  return category;
};

// Update Category
export const updateCategory = async (id, data) => {
  const existingCategory = await Category.findById(id);

  if (!existingCategory) {
    throw createError("Category not found", 404);
  }

  const name = data.name.trim();

  // Check duplicate name
  const duplicateCategory = await Category.findOne({
    name: {
      $regex: `^${escapeRegex(name)}$`,
      $options: "i",
    },
    _id: { $ne: id },
  });

  if (duplicateCategory) {
    throw createError("Category name already exists", 409);
  }

  const category = await Category.findByIdAndUpdate(
    id,
    {
      name,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  return category;
};

// Activate / Deactivate Category
export const deleteCategory = async (id, data) => {
  const category = await Category.findByIdAndUpdate(
    id,
    {
      isActive: data.isActive,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!category) {
    throw createError("Category not found", 404);
  }

  return category;
};

// Get All Categories
export const getCategory = async () => {
  const categories = await Category.find().sort({
    index: 1,
  });

  return categories;
};

// Get Active Category Options
export const getCategoryOptions = async () => {
  const categories = await Category.find({
    isActive: true,
  })
    .sort({ index: 1 })
    .select("name");

  return categories;
};
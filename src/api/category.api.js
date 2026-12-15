//src/api/category.api.js

import api from "./axios";

// Get all categories
export const getCategories = () =>
  api.get("/categories");


// Get actvie categories 
export const getCategoryOptions = () =>
  api.get("/categories/options");

// Create category
export const createCategory = (data) =>
  api.post("/categories", data);

// Update category
export const updateCategory = (id, data) =>
  api.put(`/categories/${id}`, data);


//  PATCH - Activate / Deactivate
export const deleteCategory = (id, data) =>
  api.patch(`/categories/${id}`, data);

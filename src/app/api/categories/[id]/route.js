//src/app/api/categories/[id]/route.js

import { withDatabase } from "@/lib/withDatabase";

import { validate } from "@/middleware/validate";

import {
  updateCategorySchema,
  deleteCategorySchema,
} from "@/validations/category.validation";

import {
  updateCategory,
  deleteCategory,
} from "@/services/category.service";

import { success } from "@/utils/apiResponse";

// PUT - Update Category
export const PUT = withDatabase(async (request, context) => {
  const { id } = await context.params;

  const validation = await validate(
    updateCategorySchema,
    request,
    { id }
  );

  if (!validation) {
    return validation.response;
  }

  const category = await updateCategory(
    id,
    validation?.body
  );

  return success("Category updated successfully", category);
});

// PATCH - Activate / Deactivate

export const PATCH = withDatabase(async (request, context) => {
  try {
    const { id } = await context.params;

    const validation = await validate(
      deleteCategorySchema,
      request,
      { id }
    );

    if (validation instanceof Response) {
      return validation;
    }

    //console.log("Category ID:", id);
    //console.log("Request body:", validation.body);

    const category = await deleteCategory(
      id,
      validation.body
    );

    return success(
      `Category ${category.isActive ? "activated" : "deactivated"} successfully`,
      category
    );

  } catch (error) {
    //console.log(error)
    return errorMiddleware(error);
  }
});
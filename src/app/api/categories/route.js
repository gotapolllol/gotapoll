//src/app/api/categories/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  createCategory,
  getCategory,
} from "@/services/category.service";

import { validate } from "@/middleware/validate";

import {
  createCategorySchema,
} from "@/validations/category.validation";

import {
  created,
  success,
} from "@/utils/apiResponse";

// POST - Create Category
export const POST = withDatabase(async (request) => {
  const validation = await validate(
    createCategorySchema,
    request
  );

  if (!validation) {
    return validation.response;
  }

  const category = await createCategory(
    validation?.body
  );

  return created("Category created successfully", category);
});

// GET - Get Categories
export const GET = withDatabase(async () => {
  const categories = await getCategory();

  return success("Categories fetched successfully", categories);
});
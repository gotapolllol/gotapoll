//src/validations/category.validation.js

import { z } from "zod";

export const createCategorySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(3, "Category name must be at least 3 characters")
      .max(50, "Category name cannot exceed 50 characters"),
  }),

  query: z.object({}),
  params: z.object({}),
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(3, "Category name must be at least 3 characters")
      .max(50, "Category name cannot exceed 50 characters"),
  }),

  query: z.object({}),
  params: z.object({
    id: z.string().min(1, "Category ID is required"),
  }),
});

export const deleteCategorySchema = z.object({
  body: z.object({
    name: z.string().optional(),
    isActive: z.boolean(),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string(),
  }).optional(),
});
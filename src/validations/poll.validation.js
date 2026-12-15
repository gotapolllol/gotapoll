//src/validations/poll.validation.js

import { z } from "zod";

export const createPollSchema = z.object({
  body: z.object({
    categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID"),

    title: z.string().trim().min(3).max(150),

    description: z.string().trim().max(1000).optional(),

    pollType: z.enum(["email", "ip"]).default("ip"),

    visibility: z.enum(["public", "private"]).default("public"),

    options: z
      .array(
        z.object({
          order: z.number().int().positive(),
          text: z.string().trim().min(1).max(100),
          image: z.string().optional().default(""),
        }),
      )
      .min(2, "At least 2 options are required"),

    bgColor: z.string().optional(),

    fontColor: z.string().optional(),

    expiresAt: z.union([
      z.coerce
        .date()
        .refine(
          (date) => date > new Date(),
          "Expiration date must be in the future",
        ),
      z.null(),
    ]),

    createdBy: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid User ID"),
  }),

  query: z.object({}),
  params: z.object({}),
});

export const updatePollSchema = z.object({
  body: z.object({
    categoryId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID")
      .optional(),

    title: z.string().trim().min(3).max(150).optional(),

    description: z.string().trim().max(1000).optional(),

    pollType: z.enum(["email", "ip"]).optional(),

    visibility: z.enum(["public", "private"]).optional(),

    options: z
      .array(
        z.object({
          _id: z.string().optional(),
          order: z.number().int().positive(),
          text: z.string().trim().min(1).max(100),
          image: z.string().optional().default(""),
        })
      )
      .min(2)
      .optional(),

    bgColor: z.string().optional(),

    fontColor: z.string().optional(),

    expiresAt: z.coerce.date().nullable().optional()
  }),

  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid poll ID"),
  }),

  query: z.object({}).optional(),
});

export const votePollSchema = z.object({
  body: z.object({
    optionId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    fingerprintId: z.string().min(1),
    platform: z.string(),
  }),

  query: z.object({}),

  params: z.object({
    pollId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
});

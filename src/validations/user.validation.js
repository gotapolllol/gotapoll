//src/validations/user.validation.js

import { z } from "zod";

export const updateUserSchema = z.object({
  body: z
    .object({
      email: z.string().email().optional(),

      // phone: z.string().optional(),

      // profileImage: z.string().url().optional(),
    })
    .strict(),

  query: z.object({}).optional(),

  params: z.object({}).optional(),
});

export const contactUsSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().email(),
      message: z.string().trim().min(10).max(5000),
    })
    .strict(),
  query: z.object({}).optional(),

  params: z.object({}).optional(),
});

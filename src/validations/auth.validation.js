//src/validations/auth.validation.js

import { z } from "zod";

export const sendOtpSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .transform((value) => value.toLowerCase()),
  }),

  query: z.object({}),
  params: z.object({}),
});

export const verifyOtpSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .transform((value) => value.toLowerCase()),

    otp: z
      .string()
      .regex(/^\d{6}$/, "OTP must be exactly 6 digits"),
  }),

  query: z.object({}),
  params: z.object({}),
});
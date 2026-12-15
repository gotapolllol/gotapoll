//src/validations/voteRequest.validator.js

import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");

export const getUsersSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

export const getVoteRequestMessagesSchema = z.object({
  params: z.object({
    pollId: objectIdSchema,
  }),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

export const getPollDetailsSchema = z.object({
  params: z.object({
    pollId: objectIdSchema,
  }),
});

export const updatePollSchema = z.object({
  params: z.object({
    pollId: objectIdSchema,
  }),
  body: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
  }).passthrough(),
});

export const getMessagesSchema = z.object({
  params: z.object({
    msgId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),

  query: z.object({
    page: z.coerce.number().default(1),
    limit: z.coerce.number().default(10),
  }),
});

export const sendVoteRequestMessageSchema = z.object({
  params: z.object({
    pollId: objectIdSchema,
  }),
  body: z.object({
    message: z.string().min(1, "Message is required"),
    createdBy: objectIdSchema,
  }),
});

//src/validators/adminVote.validator.js

import { z } from "zod";

export const addBulkVoteSchema = z.object({
  body: z.object({
    options: z
      .array(
        z.object({
          optionId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid option ID"),

          votes: z
            .number()
            .int("Votes must be an integer")
            .min(0, "Votes cannot be negative"),
        }),
      )
      .min(1, "Poll options are required")
      .refine(
        (options) =>
          options.reduce((total, option) => total + option.votes, 0) === 100,
        "Exactly 100 votes must be distributed",
      ),
  }),

  query: z.object({}),
  params: z.object({
    pollId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid poll ID"),
  }),
});

export const getBulkVoteSchema = z.object({
  params: z.object({
    pollId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid poll ID"),
  }),

  query: z.object({}),
});

export const getPollVoteStatisticsSchema = z.object({
  params: z.object({
    pollId: z.string().min(1, "Poll ID is required"),
  }),

  query: z.object({}),
});

export const deleteBulkVoteSchema = z.object({
  params: z.object({
    pollId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid poll ID"),
  }),

  body: z.object({
    voterKey: z.string().min(1),
    voterType: z.enum(["email", "ip", "system"]),
  }),
});

export const bulkPolldonwloadSchema = z.object({
  params: z.object({
    categoryid: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid poll ID"),
  }),

  query: z.object({}),
});

export const bulkPollpuploadSchema = z.object({
  params: z.object({
    categoryid: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID"),
  }),

  query: z.object({}),

  body: z.object({
    withId: z.array(
      z.object({
        _id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid poll ID"),
        title: z.string(),
        description: z.string(),
        fontColor: z.string(),
        bgColor: z.string(),
        expiresAt: z.string().nullable().optional(),
        visibility: z.enum(["public", "private"]),
        pollType: z.enum(["email", "ip"]),
        options: z
          .array(
            z.object({
              _id: z.string().optional(),
              order: z.number(),
              text: z.string().min(1, "Option text is required"),
              image: z.string().optional().default(""),
            }),
          )
          .min(2, "At least 2 options are required"),
      }),
    ),

    withoutId: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        fontColor: z.string(),
        bgColor: z.string(),
        expiresAt: z.string().nullable().optional(),
        visibility: z.enum(["public", "private"]),
        pollType: z.enum(["email", "ip"]),
        options: z
          .array(
            z.object({
              order: z.number(),
              text: z.string().min(1, "Option text is required"),
              image: z.string().optional().default(""),
            }),
          )
          .min(2, "At least 2 options are required"),
      }),
    ),
  }),
});


export const getSeoKeywordsSchema = z.object({
  params: z.object({
    pollId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid poll ID"),
  }),

  query: z.object({}),
});

export const updateSeoKeywordsSchema = z.object({
  params: z.object({
    pollId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid poll ID"),
  }),

  query: z.object({}),

  body: z.array(z.string().trim().min(1)),
});

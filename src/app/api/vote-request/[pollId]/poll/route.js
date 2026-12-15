//src/app/api/vote-request/[pollId]/poll/route.js

import { withDatabase } from "@/lib/withDatabase";
import { validate } from "@/middleware/validate";

import {
  getPollDetailsSchema,
  updatePollSchema,
} from "@/validations/voteRequest.validator";

import {
  getPollDetailsService,
  updatePollService,
} from "@/services/voteRequest.service";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import { successMessage, success } from "@/utils/apiResponse";
import authMiddleware from "@/middleware/authMiddleware";

// GET POLL DETAILS
export const GET = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      getPollDetailsSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    const poll = await getPollDetailsService(pollId);

    return success("Poll details fetched successfully", poll);

  } catch (error) {
    return errorMiddleware(error);
  }
});

// UPDATE POLL
export const PATCH = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      updatePollSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    const poll = await updatePollService(
      pollId,
      validation?.body?.limitSystemVotes
    );

    return successMessage("Poll updated successfully", poll);

  } catch (error) {
    return errorMiddleware(error);
  }
});
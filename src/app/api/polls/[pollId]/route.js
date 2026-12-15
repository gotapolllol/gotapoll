//src/app/api/poll/[pollId]/route.js

import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";
import { validate } from "@/middleware/validate";

import {
  updatePollSchema,
} from "@/validations/poll.validation";

import {
  getPollById,
  updatePoll,
  deletePoll,
} from "@/services/poll.service";

import {
  successMessage,
  success
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";

// GET SINGLE POLL
async function GETHandler(request, context) {
  try {
    const { pollId } = await context.params;

    const poll = await getPollById(pollId);

    return success(
      "Poll fetched successfully",
      poll
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

// UPDATE POLL
async function PUTHandler(request, context) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    
    const validation = await validate(
      updatePollSchema,
      request,
      { id: pollId },
    );
    
    if (validation instanceof Response) return validation;
    
    const poll = await updatePoll(
      pollId,
      validation.body,
    );

    return successMessage(
      "Poll updated successfully",
      poll
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

// DELETE POLL
export const DELETE = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const result = await deletePoll(
      pollId,
    );

    return success(
      "Poll deleted successfully",
      result
    );

  } catch (error) {
    return errorMiddleware(error);
  }
});

export const GET = withDatabase(GETHandler);
export const PUT = withDatabase(PUTHandler);
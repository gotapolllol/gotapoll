//src/app/api/polls/route.js

import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";
import { validate } from "@/middleware/validate";

import {
  createPollSchema,
} from "@/validations/poll.validation";

import {
  createPoll,
  getPolls,
} from "@/services/poll.service";

import {
  successMessage,
  success
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";

// CREATE POLL
async function POSTHandler(request) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const validation = await validate(
      createPollSchema,
      request
    );

    if (validation instanceof Response) return validation;

    const poll = await createPoll(
      validation.body,
      auth.userId
    );

    return successMessage(
      "Poll created successfully",
      poll
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

// GET ALL POLLS
async function GETHandler(request) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const query = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const polls = await getPolls(
      query,
      auth._id,
    );

    return success(
      "Polls fetched successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}





export const POST = withDatabase(POSTHandler);
export const GET = withDatabase(GETHandler);
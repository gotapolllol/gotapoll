//src/app/api/poll/[pollId]/vote/route.js

import { withDatabase } from "@/lib/withDatabase";
import { validate } from "@/middleware/validate";

import { votePollSchema } from "@/validations/poll.validation";

import { submitVote } from "@/services/poll.service";

import { successMessage } from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";

async function handler(request, context) {
  try {
    const { pollId } = await context.params;

    const validation = await validate(votePollSchema, request, { pollId });

    const forwardedFor = request.headers.get("x-forwarded-for");

    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "Unknown";

    if (validation instanceof Response) return validation;

    //console.log(validation.body)

    const vote = await submitVote(pollId, validation.body, ipAddress);

    return successMessage("Vote submitted successfully", vote);
  } catch (error) {
    return errorMiddleware(error);
  }
}

export const POST = withDatabase(handler);

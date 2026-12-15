//src/app/api/vote-request/[pollId]/message/route.js

import { withDatabase } from "@/lib/withDatabase";
import { validate } from "@/middleware/validate";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import { successMessage, success } from "@/utils/apiResponse";

import { sendVoteRequestMessagesService } from "@/services/voteRequest.service";

import { sendVoteRequestMessageSchema } from "@/validations/voteRequest.validator";
import authMiddleware from "@/middleware/authMiddleware";

export const POST = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      sendVoteRequestMessageSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    const message = await sendVoteRequestMessagesService(
      pollId,
      validation.body
    );

    return success(
      "Vote request message sent successfully",
      message
    );

  } catch (error) {
     return errorMiddleware(error);
  }
});
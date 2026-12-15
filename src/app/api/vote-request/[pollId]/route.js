//src/app/api/vote-request/[pollId]/route.js


import { withDatabase } from "@/lib/withDatabase";
import { validate } from "@/middleware/validate";

import { getVoteRequestMessagesSchema } from "@/validations/voteRequest.validator";
import { getVoteRequestMessagesService } from "@/services/voteRequest.service";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import { successMessage, success } from "@/utils/apiResponse";
import authMiddleware from "@/middleware/authMiddleware";

export const GET = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      getVoteRequestMessagesSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    //console.log(validation.query)

    const messages = await getVoteRequestMessagesService(
      pollId,
      validation.query,
      auth
    );

    return success(
      "Vote request messages fetched successfully",
      messages
    );

  } catch (error) {
    //console.log(error)
    return errorMiddleware(error);
  }
});
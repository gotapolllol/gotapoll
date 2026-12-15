//src/app/api/vote-request/messages/[msgId]/route.js

import { withDatabase } from "@/lib/withDatabase";
import { validate } from "@/middleware/validate";

import { getMessagesSchema } from "@/validations/voteRequest.validator";
import { getMessagesService } from "@/services/voteRequest.service";


import { errorMiddleware } from "@/middleware/errorMiddleware";
import { successMessage, success } from "@/utils/apiResponse";
import authMiddleware from "@/middleware/authMiddleware";


export const GET = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { msgId } = await context.params;

    const validation = await validate(
      getMessagesSchema,
      request,
      { msgId }
    );

    if (validation instanceof Response) return validation;

    const message = await getMessagesService(msgId, validation.query);

    return success("Message fetched successfully", message);

  } catch (error) {
    //console.log(error)
     return errorMiddleware(error);
  }
});


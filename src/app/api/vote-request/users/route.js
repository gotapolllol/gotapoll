//src/app/api/vote-request/users/route.js

import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { validate } from "@/middleware/validate";
import { getUsersService } from "@/services/voteRequest.service";
import { success } from "@/utils/apiResponse";

import { getUsersSchema } from "@/validations/voteRequest.validator";

export const GET = withDatabase(async (request) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const validation = await validate(
      getUsersSchema,
      request
    );

    if (validation instanceof Response) return validation;

    const users = await getUsersService(validation.query, auth);

    return success("Users fetched successfully", users);

  } catch (error) {
    //console.log(error)
    return errorMiddleware(error);
  }
});
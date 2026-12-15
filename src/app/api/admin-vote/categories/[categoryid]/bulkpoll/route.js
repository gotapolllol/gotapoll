//src/app/api/admin-vote/categories/[categoryid]/bulkpoll/route.js

import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";
import { validate } from "@/middleware/validate";

import {
  bulkPolldonwloadService,
  bulkPolluploadService,
} from "@/services/adminVote.service";

import { successMessage, success } from "@/utils/apiResponse";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { bulkPolldonwloadSchema, bulkPollpuploadSchema } from "@/validations/adminVote.validator";

// DOWNLOAD BULK POLLS
export const GET = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { categoryid } = await context.params;

    const validation = await validate(
      bulkPolldonwloadSchema,
      request,
      { categoryid }
    );

    if (validation instanceof Response) return validation;

    const polls = await bulkPolldonwloadService(categoryid, auth);

    return success(
      "Bulk polls downloaded successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
});

// UPLOAD BULK POLLS
export const POST = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { categoryid } = await context.params;

    const validation = await validate(
      bulkPollpuploadSchema,
      request,
      { categoryid }
    );

    if (validation instanceof Response) return validation;

    // console.log(validation.body)

    const polls = await bulkPolluploadService(
      categoryid,
      validation.body,
      auth
    );

    return successMessage(
      "Bulk polls uploaded successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
});
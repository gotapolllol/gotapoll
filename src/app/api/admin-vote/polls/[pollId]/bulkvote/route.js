//src/app/api/admin-vote/polls/[pollId]/bulkvote/route.js

import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";
import { validate } from "@/middleware/validate";

import {
  getBulkVote,
  addBulkVote,
  deleteBulkVote,
} from "@/services/adminVote.service";

import { successMessage, success } from "@/utils/apiResponse";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { getBulkVoteSchema, addBulkVoteSchema, deleteBulkVoteSchema } from "@/validations/adminVote.validator";

// GET BULK VOTES
export const GET = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      getBulkVoteSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    const votes = await getBulkVote(pollId);

    return success(
      "Bulk votes fetched successfully",
      votes
    );

  } catch (error) {
    return errorMiddleware(error);
  }
});

// ADD BULK VOTES
export const POST = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      addBulkVoteSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    const votes = await addBulkVote(
      pollId,
      validation?.body?.options
    );

    return successMessage(
      "Bulk votes added successfully",
      votes
    );

  } catch (error) {
    return errorMiddleware(error);
  }
});

// DELETE BULK VOTES
export const DELETE = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    //console.log(pollId)
    const validation = await validate(
      deleteBulkVoteSchema,
      request,
      { pollId }
    );


    if (validation instanceof Response) return validation;

    const votes = await deleteBulkVote(
      pollId,
      validation.body
    );

    return successMessage(
      "Bulk votes deleted successfully",
      votes
    );

  } catch (error) {
    return errorMiddleware(error);
  }
});
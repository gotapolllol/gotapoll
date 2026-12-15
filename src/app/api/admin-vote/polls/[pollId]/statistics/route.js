//src/app/api/admin-vote/polls/[pollId]/statistics/route.js

import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";
import { validate } from "@/middleware/validate";


import {
  getPollVoteStatistics,
} from "@/services/adminVote.service";

import { successMessage, success } from "@/utils/apiResponse";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { getPollVoteStatisticsSchema } from "@/validations/adminVote.validator";

export const GET = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      getPollVoteStatisticsSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    const statistics = await getPollVoteStatistics(pollId);

    return success(
      "Poll vote statistics fetched successfully",
      statistics
    );

  } catch (error) {
    return errorMiddleware(error);
  }
});
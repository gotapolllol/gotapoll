//src/app/api/admin-vote/polls/[pollId]/seokeywords/route.js

import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { validate } from "@/middleware/validate";
import { getSeoKeywords, updateSeoKeywords } from "@/services/adminVote.service";
import { success, successMessage } from "@/utils/apiResponse";
import { getSeoKeywordsSchema, updateSeoKeywordsSchema } from "@/validations/adminVote.validator";

// GET SEO KEYWORDS
export const GET = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      getSeoKeywordsSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    const keywords = await getSeoKeywords(pollId);

    return success(
      "SEO keywords fetched successfully",
      keywords
    );

  } catch (error) {
    console.log(error)
    return errorMiddleware(error);
  }
});

// ADD / UPDATE SEO KEYWORDS
export const POST = withDatabase(async (request, context) => {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { pollId } = await context.params;

    const validation = await validate(
      updateSeoKeywordsSchema,
      request,
      { pollId }
    );

    if (validation instanceof Response) return validation;

    const keywords = await updateSeoKeywords(
      pollId,
      validation?.body
    );

    return successMessage(
      "SEO keywords updated successfully",
      keywords
    );

  } catch (error) {
    return errorMiddleware(error);
  }
});

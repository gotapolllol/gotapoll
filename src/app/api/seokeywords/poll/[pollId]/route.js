//src/app/api/seokeywords/poll/[pollId]/route.js

import { withDatabase } from "@/lib/withDatabase";

import { successMessage, success } from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import { getseokeywordsPublicPoll } from "@/services/seokeywords.service";

async function handler(request, context) {
  try {
    const { pollId } = await context.params;

    const poll = await getseokeywordsPublicPoll(pollId,);

    return success("Public poll fetched successfully", poll);
  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);

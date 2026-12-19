//src/app/api/seokeywords/polls-active/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  successMessage,
  success,
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import { getseokeywordsActivePolls } from "@/services/seokeywords.service";

async function handler(request, context) {
  try {

   const query = Object.fromEntries(request.nextUrl.searchParams);

    const polls = await getseokeywordsActivePolls(query);

    return success(
      "Active polls fetched successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);
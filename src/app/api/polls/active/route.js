//src/app/api/poll/active/[limit]/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  getActivePolls,
} from "@/services/poll.service";

import {
  successMessage,
  success,
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";

async function handler(request, context) {
  try {

   const query = Object.fromEntries(request.nextUrl.searchParams);

    const polls = await getActivePolls(query);

    return success(
      "Active polls fetched successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);
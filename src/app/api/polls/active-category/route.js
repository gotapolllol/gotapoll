//src/app/api/poll/active-category/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  getCategoryPolls,
} from "@/services/poll.service";

import {
  successMessage,
  success
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";

async function handler(request) {
  try {
    const query = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const polls = await getCategoryPolls(query);

    return success(
      "Category polls fetched successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);
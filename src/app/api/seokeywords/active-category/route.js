//src/app/api/seokeywords/active-category/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  successMessage,
  success
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import { getseokeywordsCategoryPolls } from "@/services/seokeywords.service";

async function handler(request) {
  try {
    const query = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const polls = await getseokeywordsCategoryPolls(query);

    return success(
      "Category polls fetched successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);
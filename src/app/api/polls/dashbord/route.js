//src/app/api/poll/dashbord/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  getDashboardPolls,
} from "@/services/poll.service";

import {
  successMessage,
  success
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";

async function handler(request) {
  try {
    const polls = await getDashboardPolls();

    return success(
      "Dashboard polls fetched successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);
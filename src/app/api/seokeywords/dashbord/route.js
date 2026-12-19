//src/app/api/seokeywords/dashbord/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  successMessage,
  success
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import { getseokeywordsDashboardPolls } from "@/services/seokeywords.service";

async function handler(request) {
  try {
    const polls = await getseokeywordsDashboardPolls();

    return success(
      "Dashboard polls fetched successfully",
      polls
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);
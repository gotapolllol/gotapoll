//src/app/api/user/voting-history/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  getUserVotingHistory,
} from "@/services/user.service";

import {
  successMessage,
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import authMiddleware from "@/middleware/authMiddleware";

async function handler(request) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const votes = await getUserVotingHistory(auth._id);

    return successMessage(
      "Voting history fetched successfully",
      votes
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);
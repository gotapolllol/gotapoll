//src/app/api/poll/public/[pollId]/route.js

import { withDatabase } from "@/lib/withDatabase";

import { getPublicPoll } from "@/services/poll.service";

import { successMessage, success } from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";

async function handler(request, context) {
  try {
    const { pollId } = await context.params;
    const { searchParams } = new URL(request.url);

    const fingerprintId = searchParams.get("fingerprintId");
    const platform = searchParams.get("platform");

    const forwardedFor = request.headers.get("x-forwarded-for");

    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "Unknown";

    const poll = await getPublicPoll(pollId, fingerprintId, ip, platform);

    return success("Public poll fetched successfully", poll);
  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);

//src/app/api/users/[userId]/admin-request/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  requestAdminAccess,
} from "@/services/user.service";

import {
  successMessage,
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import authMiddleware from "@/middleware/authMiddleware";

async function handler(request, context) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const { userId } = await context.params;

    // User can request admin access only for themselves.
    if (String(auth._id) !== String(userId)) {
      return errorMiddleware(
        new Error("You cannot request access for another user")
      );
    }

    const user = await requestAdminAccess(userId);

    return successMessage(
      "Admin access requested successfully",
      user
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const PATCH = withDatabase(handler);
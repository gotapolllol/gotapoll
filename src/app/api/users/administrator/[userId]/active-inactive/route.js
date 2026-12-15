//src/app/api/user/administrator/[userId]/active-inactive/route.js

import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { userInActive } from "@/services/user.service";
import { successMessage } from "@/utils/apiResponse";

async function handler(request, context) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    // Add administrator role authorization here.

    const { userId } = await context.params;

    if (!userId) {
      return errorMiddleware(new Error("User ID is required"));
    }

      const user = await userInActive(userId);

    return successMessage(
      "User status updated successfully",
      user
    );
  } catch (error) {
    //console.log(error)
    return errorMiddleware(error);
  }
}

export const PATCH = withDatabase(handler);
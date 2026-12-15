//src/app/api/users/administrator/[userId]/admin-access/route.js

import { withDatabase } from "@/lib/withDatabase";

import { adminAccessUser } from "@/services/user.service";

import { successMessage } from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import authMiddleware from "@/middleware/authMiddleware";

async function handler(request, context) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    // Ensure only administrators can access this endpoint.
    if (auth.role !== "administrator") {
      return errorMiddleware(new Error("Access denied. Administrator only."));
    }

    const { userId } = await context.params;

    const user = await adminAccessUser(userId);

    return successMessage("Admin access granted successfully", user);
  } catch (error) {
    return errorMiddleware(error);
  }
}

export const PATCH = withDatabase(handler);

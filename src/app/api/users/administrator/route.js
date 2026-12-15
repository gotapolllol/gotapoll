//src/app/api/users/administrator/route.js

import { withDatabase } from "@/lib/withDatabase";

import {
  getUserList,
} from "@/services/user.service";

import {
  successMessage,
  success
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";
import authMiddleware from "@/middleware/authMiddleware";

async function handler(request) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;
    
    // Ensure only administrators can access this endpoint.
    if (auth.role !== "administrator") {
      return errorMiddleware(
        new Error("Access denied. Administrator only.")
      );
    }

    const query = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const users = await getUserList(
      query.page,
      query.limit,
      query.search,
      query.role,
      query.active,
      query.adminRequest
    );

    return success(
      "Users fetched successfully",
      users
    );

  } catch (error) {
    //console.log(error)
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(handler);
//src/app/api/user/profile/route.js
import { withDatabase } from "@/lib/withDatabase";
import authMiddleware from "@/middleware/authMiddleware";

import {
  getUserProfile,
  updateUserProfile,
} from "@/services/user.service";

import { validate } from "@/middleware/validate";
import { updateUserSchema } from "@/validations/user.validation";

import {
  successMessage,
  badRequest,
  success,
} from "@/utils/apiResponse";

import { errorMiddleware } from "@/middleware/errorMiddleware";

// GET USER PROFILE
async function GETHandler(request) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const user = await getUserProfile(auth._id);

    if (!user) {
      return badRequest("User not found");
    }

    return success(
      "User profile fetched successfully",
      user
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

// UPDATE USER PROFILE
async function PUTHandler(request) {
  try {
    const auth = await authMiddleware(request);

    if (auth instanceof Response) return auth;

    const validation = await validate(
      updateUserSchema,
      request
    );

    if (validation instanceof Response) return validation;

    const user = await updateUserProfile(
      auth._id,
      validation.body
    );

    if (!user) {
      return badRequest("User not found");
    }

    return successMessage(
      "User profile updated successfully",
      user
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const GET = withDatabase(GETHandler);
export const PUT = withDatabase(PUTHandler);
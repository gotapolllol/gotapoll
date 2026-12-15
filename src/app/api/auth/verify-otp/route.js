//src/app/api/auth/verify-otp/route.js

import { validate } from "@/middleware/validate";
import { verifyOtpSchema } from "@/validations/auth.validation";
import { verifyLoginOtp } from "@/services/auth.service";
import { success } from "@/utils/apiResponse";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { withDatabase } from "@/lib/withDatabase";

async function handler(request) {
  try {
    // Validate request
    const validation = await validate(
      verifyOtpSchema,
      request
    );

    if (!validation) {
      return validation.response;
    }

    const { email, otp } = validation?.body;

    // Verify OTP and login
    const result = await verifyLoginOtp(email, otp);

    return success(
      "Login successful",
      result
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const POST = withDatabase(handler);

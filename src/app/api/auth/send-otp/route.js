//src/app/api/auth/send-otp/route.js

import { validate } from "@/middleware/validate";
import { sendOtpSchema } from "@/validations/auth.validation";
import { sendLoginOtp } from "@/services/auth.service";
import { badRequest, successMessage } from "@/utils/apiResponse";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { withDatabase } from "@/lib/withDatabase";

async function handler(request) {
  try {
    //console.log("SEND OTP API CALLED");
    // Validate request
    const validation = await validate(
      sendOtpSchema,
      request
    );

    if (!validation) {
      return badRequest("Validation failed");
    }

    const { email } = validation?.body;

    // Send OTP
    await sendLoginOtp(email);

    return successMessage(
      "OTP sent successfully to your email"
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const POST = withDatabase(handler);

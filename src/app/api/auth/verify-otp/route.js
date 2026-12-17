//src/app/api/auth/verify-otp/route.js

import { NextResponse } from "next/server";

import { validate } from "@/middleware/validate";
import { verifyOtpSchema } from "@/validations/auth.validation";
import { verifyLoginOtp } from "@/services/auth.service";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { withDatabase } from "@/lib/withDatabase";
import config from "@/config/config";

async function handler(request) {
  try {
    // Validate request
    const validation = await validate(verifyOtpSchema, request);

    if (!validation) {
      return validation.response;
    }

    const { email, otp } = validation.body;

    // Verify OTP and login
    const result = await verifyLoginOtp(email, otp);

    // Extract token and user
    const { token, user } = result;

    if (!token) {
      throw new Error("Authentication token not generated");
    }

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      data: {
        user,
      },
    });

    // Save HTTP-only authentication cookie
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: config?.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    // Save user role
    response.cookies.set("role", user.role.toLowerCase(), {
      httpOnly: true,
      secure: config?.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    return errorMiddleware(error);
  }
}

export const POST = withDatabase(handler);

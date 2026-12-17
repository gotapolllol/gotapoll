//src/app/api/auth/logout/route.js

import config from "@/config/config";
import { success } from "@/utils/apiResponse";

export async function POST(request) {
  try {
    // Clear authentication cookie
    const response = success("Logged out successfully");

    response.cookies.set("token", "", {
      httpOnly: true,
      secure: config?.NODE_ENV === "production",
      sameSite: "lax",
      expires: new Date(0),
      path: "/",
    });
    response.cookies.set("role", "", {
      httpOnly: true,
      secure: config?.NODE_ENV === "production",
      sameSite: "lax",
      expires: new Date(0),
      path: "/",
    });

    return response;

  } catch (error) {
    console.error("Logout error:", error);

    return Response.json(
      {
        success: false,
        message: "Logout failed",
      },
      { status: 500 }
    );
  }
}
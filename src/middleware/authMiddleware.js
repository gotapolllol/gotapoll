//src/middleware/authMiddleware.js

import jwt from "jsonwebtoken";

import User from "@/models/User";
import config from "@/config/config";
import connectDatabase from "@/lib/mongodb";

import { unauthorized } from "@/utils/apiResponse";

const authMiddleware = async (request) => {
  try {
    // Get authorization header
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return {
        success: false,
        response: unauthorized(
          "Authentication token is required"
        ),
      };
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    // Verify JWT token
    const decoded = jwt.verify(
      token,
      config.JWT_SECRET
    );

    // Connect database
    await connectDatabase();

    // Find user
    const user = await User.findById(decoded.userId).select(
      "_id email isEmailVerified role"
    );

    if (!user || !user.isEmailVerified) {
      return {
        success: false,
        response: unauthorized(
          "User not found or email not verified"
        ),
      };
    }

    // Return authenticated user
    return user;

  } catch (error) {
    console.error("Authentication error:", error.message);

    return {
      success: false,
      response: unauthorized(
        "Invalid or expired authentication token"
      ),
    };
  }
};

export default authMiddleware;
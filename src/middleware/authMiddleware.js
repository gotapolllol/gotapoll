//src/middleware/authMiddleware.js

import jwt from "jsonwebtoken";

import User from "@/models/User";
import config from "@/config/config";
import connectDatabase from "@/lib/mongodb";
import { unauthorized } from "@/utils/apiResponse";

const authMiddleware = async (request) => {
  try {
    // Get token from HTTP-only cookie
    const token = request.cookies.get("token")?.value;

    if (!token) {
      return unauthorized("Authentication token is required");
    }

    // Verify JWT
    const decoded = jwt.verify(token, config.JWT_SECRET);

    await connectDatabase();

    const user = await User.findById(decoded.userId).select(
      "_id email isEmailVerified role",
    );

    if (!user) {
      return unauthorized("User not found");
    }

    if (!user.isEmailVerified) {
      return unauthorized("Email is not verified");
    }

    return user;
  } catch (error) {
    console.error("Authentication error:", error.message);

    return unauthorized("Invalid or expired authentication token");
  }
};

export default authMiddleware;

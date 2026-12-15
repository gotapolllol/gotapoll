//src/services/auth.service.js

import crypto from "crypto";
import jwt from "jsonwebtoken";

import User from "@/models/User";
import config from "@/config/config";
import { sendOtpEmail } from "@/utils/sendOtpEmail";

// Generate secure 6-digit OTP
const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP
const hashOtp = (otp) => {
  return crypto
    .createHmac("sha256", config.OTP_SECRET)
    .update(otp)
    .digest("hex");
};

// Send OTP
export const sendLoginOtp = async (email) => {
  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({ email });
  }

  if (!user.isActive) {
    const error = new Error(
      "Your account is inactive. Please contact your administrator for assistance.",
    );

    error.statusCode = 403;
    throw error;
  }

  const now = new Date();

  // 60-second resend cooldown
  if (
    user.otpLastSentAt &&
    now.getTime() - user.otpLastSentAt.getTime() < 60000
  ) {
    const error = new Error("Please wait before requesting another OTP");

    error.statusCode = 429;
    throw error;
  }

  const otp = generateOtp();

  user.otpHash = hashOtp(otp);

  user.otpExpiresAt = new Date(
    now.getTime() + Number(config.OTP_EXPIRES_MINUTES) * 60 * 1000,
  );

  user.otpAttempts = 0;
  user.otpLastSentAt = now;

  await user.save();

  try {
    await sendOtpEmail(email, otp);
  } catch (error) {
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpLastSentAt = null;

    await user.save();

    throw error;
  }

  return true;
};

// Verify OTP and login
export const verifyLoginOtp = async (email, otp) => {
  const user = await User.findOne({ email });

  if (!user || !user.otpHash || !user.otpExpiresAt) {
    const error = new Error("Invalid or expired OTP");
    error.statusCode = 400;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error("Your account is inactive");
    error.statusCode = 403;
    throw error;
  }

  // Check expiration
  if (user.otpExpiresAt <= new Date()) {
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;

    await user.save();

    const error = new Error("OTP has expired");
    error.statusCode = 400;
    throw error;
  }

  // Maximum 5 attempts
  if (user.otpAttempts >= 5) {
    const error = new Error(
      "Too many incorrect OTP attempts. Request a new OTP.",
    );

    error.statusCode = 429;
    throw error;
  }

  // Compare OTP hashes safely
  const submittedHash = hashOtp(otp);

  const storedBuffer = Buffer.from(user.otpHash, "hex");
  const submittedBuffer = Buffer.from(submittedHash, "hex");

  const isValid =
    storedBuffer.length === submittedBuffer.length &&
    crypto.timingSafeEqual(storedBuffer, submittedBuffer);

  if (!isValid) {
    user.otpAttempts += 1;

    await user.save();

    const error = new Error("Invalid OTP");
    error.statusCode = 400;
    throw error;
  }

  // Mark email verified
  user.isEmailVerified = true;

  // Clear OTP information
  user.otpHash = null;
  user.otpExpiresAt = null;
  user.otpAttempts = 0;
  user.otpLastSentAt = null;

  await user.save();

  // Generate JWT
  const token = jwt.sign(
    {
      userId: user._id.toString(),
    },
    config.JWT_SECRET,
    {
      expiresIn: config.JWT_EXPIRES_IN,
    },
  );

  return {
    user: {
      _id: user._id,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
    token,
  };
};

//src/api/auth.api.js

import api from "./axios";

// Send OTP
export const sendOtp = async (data) => {
  const response = await api.post("/auth/send-otp", data);

  return response;
};

// Verify OTP
export const verifyOtp = async (data) => {
  const response = await api.post("/auth/verify-otp", data);

  return response;
};
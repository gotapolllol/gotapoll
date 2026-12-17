//src/config/config.js

const config = {
  environment: process.env.NODE_ENV || "development",
  MONGODB_URI: process.env.MONGODB_URI || "",
  APP_URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: "7d",
  OTP_SECRET: process.env.JWT_SECRET || "",
  OTP_EXPIRES_MINUTES: 5,
  EMAIL_USER: process.env.EMAIL_USER || "",
  EMAIL_PASS: process.env.EMAIL_PASS || "",
  ADSENSEID: process.env.NEXT_PUBLIC_ADSENSE_ID || "",
  SLOT: process.env.NEXT_PUBLIC_SLOT || "",
};

export default config;

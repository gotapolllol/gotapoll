//src/lib/mongodb.js

import mongoose from "mongoose";
import config from "@/config/config";

const MONGODB_URI = config.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is missing in .env.local");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  };
}

const connectDatabase = async () => {
  try {
    if (cached.conn) {
      return cached.conn;
    }

    if (!cached.promise) {
      cached.promise = mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      });
    }

    cached.conn = await cached.promise;

    //console.log("MongoDB connected successfully");

    return cached.conn;
  } catch (error) {
    cached.promise = null;

    console.error("MongoDB connection failed:", error.message);

    throw error;
  }
};

export default connectDatabase;
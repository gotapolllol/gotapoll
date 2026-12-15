//src/app/api/route.js

import { NextResponse } from "next/server";
import connectDatabase from "@/lib/mongodb";
import { withCors, handleOptions } from "@/lib/cors";
import { errorMiddleware } from "@/middleware/errorMiddleware";

export async function GET(request) {
  try {
    await connectDatabase();

    const response = NextResponse.json({
      success: true,
      message: "Gotapoll API Server is Running!",
    });

    return withCors(request, response);
  } catch (error) {
    return withCors(request, errorMiddleware(error));
  }
}

export async function OPTIONS(request) {
  return handleOptions(request);
}
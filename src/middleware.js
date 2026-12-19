// src/middleware.js

import { NextResponse } from "next/server";
import appConfig  from "@/config/config";

const allowedOrigins = [
  appConfig?.APP_URL,
  // "http://localhost:3000",
  // "http://192.168.1.4:3000",
].filter(Boolean);

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const origin = request.headers.get("origin");

  // Handle CORS
  const isAllowedOrigin = origin && allowedOrigins.includes(origin);

  // Handle preflight OPTIONS request
  if (request.method === "OPTIONS") {
    const response = new NextResponse(null, { status: 204 });

    if (isAllowedOrigin) {
      response.headers.set("Access-Control-Allow-Origin", origin);
      response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
      response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
      response.headers.set("Access-Control-Allow-Credentials", "true");
      response.headers.set("Vary", "Origin");
    }

    return response;
  }

  // Authentication details
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value?.toLowerCase();

  // Admin routes
  if (pathname.startsWith("/admin")) {
    if (!token || !["admin", "administrator"].includes(role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Administrator routes
  if (pathname.startsWith("/administrator")) {
    if (!token || role !== "administrator") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Profile routes
  if (pathname.startsWith("/profile")) {
    if (!token || !["admin", "administrator", "user"].includes(role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  const response = NextResponse.next();

  // Add CORS headers
  if (isAllowedOrigin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Vary", "Origin");
  }

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/administrator/:path*",
    "/profile/:path*",
    "/api/:path*",
  ],
};
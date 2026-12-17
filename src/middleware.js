//src/middleware.js

import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Get authentication details from cookies
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value?.toLowerCase();

  // console.log(token);
  // console.log(role);
  // console.log(pathname);

  // Admin routes: admin and administrator can access
  if (pathname.startsWith("/admin")) {
    if (!token || !["admin", "administrator"].includes(role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Administrator routes: only administrator can access
  if (pathname.startsWith("/administrator")) {
    if (!token || role !== "administrator") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  if (pathname.startsWith("/profile")) {
    if (!token || !["admin", "administrator", "user"].includes(role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/administrator/:path*", "/profile/:path*"],
};

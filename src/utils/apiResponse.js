//src/utils/apiResponse.js

import { NextResponse } from "next/server";

// 200 - Success with data
export const success = (message, data = null) => {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status: 200 }
  );
};

// 200 - Success with HTML
export const successHtml = (html) => {
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
};

// 200 - Success without data
export const successMessage = (message) => {
  return NextResponse.json(
    {
      success: true,
      message,
    },
    { status: 200 }
  );
};

// 201 - Created
export const created = (message, data = null) => {
  return NextResponse.json(
    {
      success: true,
      message,
      ...(data !== null && { data }),
    },
    { status: 201 }
  );
};

// 400 - Bad Request
export const badRequest = (message, errors = null) => {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(errors && { errors }),
    },
    { status: 400 }
  );
};

// 401 - Unauthorized
export const unauthorized = (message = "Unauthorized access") => {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 401 }
  );
};

// 403 - Forbidden
export const forbidden = (message = "Access forbidden") => {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 403 }
  );
};

// 404 - Not Found
export const notFound = (message) => {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 404 }
  );
};

// 409 - Conflict
export const conflict = (message) => {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 409 }
  );
};

// 500 - Internal Server Error
export const serverError = (message = "Internal server error") => {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 500 }
  );
};
//src/lib/cors.js

import config from "@/config/config";

const allowedOrigins = config.APP_URL
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);

export const corsHeaders = (request) => {
  const origin = request.headers.get("origin");

  const headers = new Headers();

  if (!origin) {
    return headers;
  }

  const normalizedOrigin = origin.replace(/\/$/, "");

  if (allowedOrigins.includes(normalizedOrigin)) {
    headers.set("Access-Control-Allow-Origin", normalizedOrigin);

    headers.set("Access-Control-Allow-Credentials", "true");

    headers.set(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    );

    headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );

    headers.set("Vary", "Origin");
  }

  return headers;
};

export const handleOptions = (request) => {
  const headers = corsHeaders(request);

  const origin = request.headers.get("origin");

  if (origin && !headers.has("Access-Control-Allow-Origin")) {
    return new Response(null, { status: 403 });
  }

  return new Response(null, {
    status: 204,
    headers,
  });
};

export const withCors = (request, response) => {
  const headers = corsHeaders(request);

  headers.forEach((value, key) => {
    response.headers.set(key, value);
  });

  return response;
};
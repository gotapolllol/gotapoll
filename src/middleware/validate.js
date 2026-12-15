// src/middleware/validate.js

import { badRequest } from "@/utils/apiResponse";

export const validate = async (
  schema,
  request,
  params = {}
) => {
  try {
    // Request body
    let body = {};

    if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
      body = await request.json();
    }

    // Query parameters
    const query = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    // Route parameters
    const result = schema.safeParse({
      body,
      query,
      params,
    });

    // Validation errors
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      return badRequest("Validation failed", errors);
    }

    // Return only validated data
    return result.data;

  } catch (error) {
    console.error("VALIDATION ERROR:", error);

    return badRequest("Invalid request body");
  }
};
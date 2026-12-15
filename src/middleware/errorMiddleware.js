import {
  conflict,
  badRequest,
  unauthorized,
  forbidden,
  serverError,
} from "@/utils/apiResponse";

export const errorMiddleware = (error) => {
  console.error("API Error:", error);

  if (error.code === 11000) {
    return conflict("Duplicate record already exists");
  }

  if (error.name === "ValidationError") {
    return badRequest("Validation failed");
  }

  if (error.name === "CastError") {
    return badRequest("Invalid ID or data format");
  }

  if (error.statusCode === 400) {
    return badRequest(error.message);
  }

  if (error.statusCode === 401) {
    return unauthorized(error.message);
  }

  if (error.statusCode === 403) {
    return forbidden(error.message);
  }

  if (error.statusCode === 429) {
    return Response.json(
      {
        success: false,
        message: error.message,
      },
      { status: 429 }
    );
  }

  return serverError();
};
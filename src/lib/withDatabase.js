//src/lib/withDatabase.js
import connectDatabase from "@/lib/mongodb";
import { errorMiddleware } from "@/middleware/errorMiddleware";

export const withDatabase = (handler) => {
  return async (request, context) => {
    try {
      await connectDatabase();

      const response = await handler(request, context);

      return response;
    } catch (error) {
      console.error("DATABASE WRAPPER ERROR:", error);

      return errorMiddleware(error);
    }
  };
};
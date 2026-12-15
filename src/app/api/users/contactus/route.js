//src/app/api/users/contactus/route.js

import { contactUsSchema } from "@/validations/user.validation";
import { withDatabase } from "@/lib/withDatabase";
import { errorMiddleware } from "@/middleware/errorMiddleware";
import { badRequest, successMessage } from "@/utils/apiResponse";
import { validate } from "@/middleware/validate";
import { sendContactUsEmailService } from "@/services/user.service";

// CONTACT US
async function POSTHandler(request) {
  try {
    const validation = await validate(
      contactUsSchema,
      request
    );

    if (validation instanceof Response) return validation;

    const result = await sendContactUsEmailService(
      validation.body
    );

    if (!result) {
      return badRequest("Unable to send your message");
    }

    return successMessage(
      "Your message has been sent successfully. Please check your email for acknowledgement.",
      result
    );

  } catch (error) {
    return errorMiddleware(error);
  }
}

export const POST = withDatabase(POSTHandler);
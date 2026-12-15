//src/utils/sendOtpEmail.js

import config from "@/config/config";

const transporter = require("../config/email");

export const sendOtpEmail = async (email, otp) => {
  if (config.environment === "development") {
    console.log(`Development OTP for ${email}: ${otp}`);
    return true;
  }
  await transporter.sendMail({
    from: `"Gotapoll" <${config.EMAIL_USER}>`,
    to: email,
    subject: "Your Gotapoll Login OTP",

    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>

<body style="margin:0; padding:0; background-color:#f4f5fb; font-family:Arial, Helvetica, sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#f4f5fb; padding:40px 15px;">

    <tr>
      <td align="center">

        <table width="100%" cellpadding="0" cellspacing="0" border="0"
          style="max-width:480px; background-color:#ffffff; border-radius:18px; overflow:hidden;">

          <!-- Header -->
          <tr>
            <td align="center"
              style="background-color:#4338ca; padding:35px 25px;">

              <div style="
  display:inline-block;
  background-color:rgba(255,255,255,0.15);
  border:1px solid rgba(255,255,255,0.2);
  border-radius:14px;
  padding:12px 18px;
">
  <a href="${config.APP_URL}"
     style="
       color:#ffffff;
       font-size:24px;
       font-weight:bold;
       letter-spacing:1px;
       text-decoration:none;
     ">
    Gotapoll
  </a>
</div>

              <h1 style="
                color:#ffffff;
                font-size:25px;
                margin:22px 0 8px;
                font-weight:700;
              ">
                Welcome to GoTapoll!!!
              </h1>

              <p style="
                color:#e0e7ff;
                font-size:14px;
                margin:0;
                line-height:22px;
              ">
                Secure access to your Gotapoll account
              </p>

            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding:35px 30px 25px;">

              <h2 style="
                color:#1e1b4b;
                font-size:21px;
                margin:0 0 12px;
                font-weight:700;
              ">
                Verify your email address
              </h2>

              <p style="
                color:#64748b;
                font-size:14px;
                line-height:24px;
                margin:0 0 25px;
              ">
                We're glad to have you here! Please use the verification
                code below to securely sign in to your Gotapoll account.
              </p>

              <!-- OTP Box -->
              <table width="100%" cellpadding="0" cellspacing="0"
                style="background-color:#eef2ff; border:1px solid #c7d2fe; border-radius:14px;">

                <tr>
                  <td align="center" style="padding:25px 15px;">

                    <p style="
                      color:#6366f1;
                      font-size:12px;
                      font-weight:bold;
                      letter-spacing:2px;
                      margin:0 0 12px;
                    ">
                      YOUR VERIFICATION CODE
                    </p>

                    <h1 style="
                      color:#3730a3;
                      font-size:36px;
                      letter-spacing:10px;
                      font-weight:700;
                      margin:0;
                    ">
                      ${otp}
                    </h1>

                  </td>
                </tr>
              </table>

              <!-- Expiry -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:22px 0 5px;">

                    <p style="
                      color:#64748b;
                      font-size:13px;
                      line-height:22px;
                      margin:0;
                    ">
                      ⏱ This code expires in
                      <strong style="color:#4338ca;">
                        ${config.OTP_EXPIRES_MINUTES || 5} minutes
                      </strong>.
                    </p>

                  </td>
                </tr>
              </table>

              <div style="
                height:1px;
                background-color:#e2e8f0;
                margin:25px 0;
              "></div>

              <!-- Security Notice -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="35" valign="top">
                    <div style="
                      width:28px;
                      height:28px;
                      line-height:28px;
                      text-align:center;
                      background-color:#fef3c7;
                      border-radius:50%;
                      color:#92400e;
                      font-size:15px;
                    ">
                      !
                    </div>
                  </td>

                  <td>
                    <p style="
                      color:#475569;
                      font-size:12px;
                      line-height:20px;
                      margin:0;
                    ">
                      <strong style="color:#334155;">Security reminder</strong><br/>
                      Never share this verification code with anyone.
                      Gotapoll will never ask you to share your OTP.
                    </p>
                  </td>
                </tr>
              </table>

              <p style="
                color:#94a3b8;
                font-size:12px;
                line-height:20px;
                margin:25px 0 0;
                text-align:center;
              ">
                If you didn't request this verification code,
                you can safely ignore this email.
              </p>

            </td>
          </tr>

          <!-- Footer -->
<tr>
  <td align="center"
    style="background-color:#f8fafc; padding:25px 20px; border-top:1px solid #e2e8f0;">

    <a href="${config.APP_URL}"
       style="
         color:#4338ca;
         font-size:18px;
         font-weight:bold;
         text-decoration:none;
       ">
      Gotapoll
    </a>

    <p style="
      color:#64748b;
      font-size:12px;
      margin:10px 0;
    ">
      Making every vote count.
    </p>

    <a href="${config.APP_URL}"
       style="
         color:#6366f1;
         font-size:12px;
         text-decoration:none;
       ">
      ${config.APP_URL}
    </a>

    <p style="
      color:#94a3b8;
      font-size:11px;
      margin:15px 0 0;
    ">
      © ${new Date().getFullYear()} Gotapoll. All rights reserved.
    </p>

  </td>
</tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`,
  });

  return true;
};


export const sendContactUsEmail = async (body) => {
  const { name, email, message } = body;

  const adminEmail = config.EMAIL_USER;

  // Development mode
  if (config.environment === "development") {
    console.log("Contact Us Email:", {
      name,
      email,
      message,
      cc: adminEmail,
    });

    return true;
  }

  // Escape user input before inserting into HTML
  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[char]);

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br/>");

  // Common Email Template
  const emailTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>

<body style="margin:0;padding:0;background-color:#f4f5fb;font-family:Arial,Helvetica,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0"
  style="background-color:#f4f5fb;padding:40px 15px;">
  <tr>
    <td align="center">

      <table width="100%" cellpadding="0" cellspacing="0"
        style="max-width:550px;background:#ffffff;border-radius:18px;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td align="center"
            style="background-color:#4338ca;padding:35px 25px;">

            <a href="${config.APP_URL}"
              style="color:#ffffff;font-size:26px;font-weight:bold;text-decoration:none;">
              Gotapoll
            </a>

            <h1 style="color:#ffffff;font-size:24px;margin:20px 0 8px;">
              Thank You for Contacting Us!
            </h1>

            <p style="color:#e0e7ff;font-size:14px;margin:0;line-height:22px;">
              Making every opinion count.
            </p>

          </td>
        </tr>

        <!-- Content -->
        <tr>
          <td style="padding:35px 30px;">

            <h2 style="color:#1e1b4b;font-size:21px;">
              Hello ${safeName},
            </h2>

            <p style="color:#64748b;font-size:14px;line-height:25px;">
              Thank you for reaching out to Gotapoll!
              We have successfully received your message.
              We appreciate you taking the time to share your
              questions, feedback and suggestions with us.
            </p>

            <!-- Success Box -->
            <table width="100%" cellpadding="0" cellspacing="0"
              style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;">

              <tr>
                <td align="center" style="padding:25px 15px;">

                  <div style="font-size:35px;">✓</div>

                  <h2 style="color:#3730a3;font-size:20px;margin:10px 0;">
                    Message Received!
                  </h2>

                  <p style="color:#64748b;font-size:13px;line-height:22px;margin:0;">
                    Your enquiry has been successfully submitted to our team.
                  </p>

                </td>
              </tr>
            </table>

            <!-- User Message -->
            <h3 style="color:#1e1b4b;font-size:16px;margin-top:25px;">
              Your Submitted Details
            </h3>

            <p style="color:#334155;font-size:14px;">
              <strong>Name:</strong> ${safeName}
            </p>

            <p style="color:#334155;font-size:14px;">
              <strong>Email:</strong> ${safeEmail}
            </p>

            <p style="color:#334155;font-size:14px;font-weight:bold;">
              Your Message:
            </p>

            <p style="color:#475569;font-size:14px;line-height:24px;">
              ${safeMessage}
            </p>

            <p style="color:#64748b;font-size:14px;line-height:24px;margin-top:25px;">
              Our team will review your enquiry and get back to you.
              Thank you for being a part of Gotapoll!
            </p>

            <p style="color:#4338ca;font-size:14px;font-weight:bold;">
              Best Regards,<br/>
              Team Gotapoll
            </p>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td align="center"
            style="background-color:#f8fafc;padding:25px 20px;border-top:1px solid #e2e8f0;">

            <a href="${config.APP_URL}"
              style="color:#4338ca;font-size:18px;font-weight:bold;text-decoration:none;">
              Gotapoll
            </a>

            <p style="color:#64748b;font-size:12px;margin:10px 0;">
              Making every vote count.
            </p>

            <a href="${config.APP_URL}"
              style="color:#6366f1;font-size:12px;text-decoration:none;">
              ${config.APP_URL}
            </a>

            <p style="color:#94a3b8;font-size:11px;margin:15px 0 0;">
              © ${new Date().getFullYear()} Gotapoll. All rights reserved.
            </p>

          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>
`;

  // Send One Email to User + Admin in CC
  await transporter.sendMail({
    from: `"Gotapoll" <${config.EMAIL_USER}>`,
    to: email,
    cc: adminEmail,
    subject: "We Received Your Message | Gotapoll",
    html: emailTemplate,
  });

  return true;
};
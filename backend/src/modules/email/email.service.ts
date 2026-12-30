import nodemailer from "nodemailer";
import type { SendEmailInput } from "./email.types.js";
import { AppError } from "../../utils/app-error.js";

const smtpPort = Number(process.env.SMTP_PORT);
const smtpSecure = process.env.SMTP_SECURE === "true";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmail = async ({
  to,
  subject,
  html,
  text,
}: SendEmailInput): Promise<void> => {
  if (
    !process.env.SMTP_HOST ||
    !smtpPort ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS
  ) {
    throw new AppError("Email SMTP configuration is missing", 500);
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      html,
      text,
    });
  } catch (error) {
    console.error("Email sending failed:", error);
    throw new AppError("Unable to send email", 500);
  }
};

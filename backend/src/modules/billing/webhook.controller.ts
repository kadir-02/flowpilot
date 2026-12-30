import type { Request, Response, NextFunction } from "express";
import { verifyWebhookSignature } from "./webhook.utils.js";
import { processRazorpayWebhook } from "./webhook.service.js";
import { sendSuccess } from "../../utils/api-response.js";
import { AppError } from "../../utils/app-error.js";

export const handleRazorpayWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!Buffer.isBuffer(req.body)) {
      throw new AppError("Invalid webhook request body", 400);
    }

    const signature = req.headers["x-razorpay-signature"];

    if (!signature || Array.isArray(signature)) {
      throw new AppError("Webhook signature is missing", 400);
    }

    const isValid = verifyWebhookSignature(req.body, signature);

    if (!isValid) {
      throw new AppError("Invalid webhook signature", 400);
    }

    const event = JSON.parse(req.body.toString("utf8"));

    const eventId = req.headers["x-razorpay-event-id"];

    if (!eventId || Array.isArray(eventId)) {
      throw new AppError("Webhook event ID is missing", 400);
    }

    await processRazorpayWebhook(event, eventId);

    sendSuccess(res, "Webhook processed successfully");
  } catch (error) {
    next(error);
  }
};

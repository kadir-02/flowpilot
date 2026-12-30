import Payment from "./payment.model.js";
import WebhookEvent from "./webhook-event.model.js";
import { AppError } from "../../utils/app-error.js";
import { processSuccessfulPayment } from "./payment-processing.service.js";

interface RazorpayWebhookEvent {
  event: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        error_description?: string;
      };
    };
  };
}

export const processRazorpayWebhook = async (
  event: RazorpayWebhookEvent,
  eventId: string,
): Promise<void> => {
  // Ignore events that have already been processed.
  const existingEvent = await WebhookEvent.findOne({ eventId });

  if (existingEvent) return;

  const paymentEntity = event.payload?.payment?.entity;

  if (
    event.event === "payment.captured" ||
    event.event === "payment.failed"
  ) {
    if (
      !paymentEntity?.id ||
      !paymentEntity.order_id ||
      typeof paymentEntity.amount !== "number" ||
      !paymentEntity.currency
    ) {
      throw new AppError("Invalid Razorpay payment event", 400);
    }

    const payment = await Payment.findOne({
      provider: "razorpay",
      providerOrderId: paymentEntity.order_id,
    });

    if (!payment) {
      throw new AppError("Payment record not found", 404);
    }

    if (
      payment.amount !== paymentEntity.amount ||
      payment.currency !== paymentEntity.currency
    ) {
      throw new AppError("Payment amount or currency mismatch", 400);
    }

    if (event.event === "payment.captured") {
      await processSuccessfulPayment({
        paymentRecordId: payment.id,
        providerPaymentId: paymentEntity.id,
      });
    }

    if (event.event === "payment.failed") {
      await Payment.findOneAndUpdate(
        {
          _id: payment._id,
          status: "pending",
          providerPaymentId: null,
        },
        {
          $set: {
            status: "failed",
            providerPaymentId: paymentEntity.id,
            failureReason:
              paymentEntity.error_description || "Payment failed",
          },
        },
      );
    }
  }

  // Save the event only after processing succeeds.
  try {
    await WebhookEvent.create({
      eventId,
      event: event.event,
      processedAt: new Date(),
    });
  } catch (error: unknown) {
    // Another request may have processed this event concurrently.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return;
    }

    throw error;
  }
};
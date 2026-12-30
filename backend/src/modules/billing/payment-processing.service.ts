import mongoose from "mongoose";
import Payment from "./payment.model.js";
import { activateSubscription } from "../subscriptions/subscription.service.js";
import { AppError } from "../../utils/app-error.js";
import User from "../users/user.model.js";
import { sendEmail } from "../email/email.service.js";
import { paymentSuccessEmailTemplate } from "../email/email.templates.js";

interface ProcessPaymentInput {
  paymentRecordId: string;
  providerPaymentId: string;
}

export const processSuccessfulPayment = async (input: ProcessPaymentInput) => {
  const session = await mongoose.startSession();

  let result:
    | {
        status: "paid";
        plan: string;
        message: string;
      }
    | undefined;

  try {
    await session.withTransaction(async () => {
      const payment = await Payment.findById(input.paymentRecordId).session(
        session,
      );

      if (!payment) {
        throw new AppError("Payment not found", 404);
      }

      if (payment.status === "paid") {
        if (payment.providerPaymentId !== input.providerPaymentId) {
          throw new AppError("Payment already processed", 409);
        }

        result = {
          status: "paid",
          plan: payment.plan,
          message: "Payment already processed",
        };

        return;
      }

      if (payment.status !== "pending") {
        throw new AppError("Payment is not pending", 400);
      }

      const updatedPayment = await Payment.findOneAndUpdate(
        {
          _id: payment._id,
          status: "pending",
          providerPaymentId: null,
        },
        {
          $set: {
            status: "paid",
            providerPaymentId: input.providerPaymentId,
            paidAt: new Date(),
          },
        },
        {
          returnDocument: "after",
          session,
        },
      );

      if (!updatedPayment) {
        throw new AppError("Payment already processed", 409);
      }

      await activateSubscription(
        payment.user.toString(),
        payment.plan,
        payment.provider,
        session,
      );

      result = {
        status: "paid",
        plan: payment.plan,
        message: "Subscription activated successfully",
      };
    });

    if (!result) {
      throw new AppError("Payment processing failed", 500);
    }

    if (!result) {
      throw new AppError("Payment processing failed", 500);
    }

    // Send email only for a newly processed payment
    if (result.message === "Subscription activated successfully") {
      try {
        const payment = await Payment.findById(input.paymentRecordId);

        if (payment) {
          const user = await User.findById(payment.user);

          if (user) {
            const emailContent = paymentSuccessEmailTemplate(
              user.name,
              payment.plan,
              payment.amount / 100,
            );

            await sendEmail({
              to: user.email,
              ...emailContent,
            });
          }
        }
      } catch (error) {
        console.error("Payment confirmation email failed:", error);
      }
    }

    return result;
  } finally {
    await session.endSession();
  }
};

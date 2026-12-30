import Payment from "./payment.model.js";
import { getPaymentProvider } from "./payment.factory.js";
import { getPlan } from "../plans/plan.config.js";
import { AppError } from "../../utils/app-error.js";
import type { PlanName } from "../plans/plan.types.js";
import type { VerifyPaymentInput } from "./payment.types.js";
import { processSuccessfulPayment } from "./payment-processing.service.js";


const isPaidPlan = (plan: string): plan is Exclude<PlanName, "free"> => {
  return plan === "pro" || plan === "business";
};

export const createCheckout = async (userId: string, planName: string) => {
  if (!isPaidPlan(planName)) {
    throw new AppError("Please select a valid paid plan", 400);
  }

  const plan = getPlan(planName);
  const provider = getPaymentProvider();

  const receipt = `fp_${Date.now()}_${userId.slice(-6)}`;

  const order = await provider.createPayment({
    amount: plan.price,
    currency: "INR",
    receipt,
  });

  const payment = await Payment.create({
    user: userId,
    plan: planName,
    provider: order.provider,
    providerOrderId: order.orderId,
    amount: Math.round(order.amount * 100),
    currency: order.currency,
    status: "pending",
  });

  return {
    paymentId: payment.id,
    plan: plan.displayName,
    provider: order.provider,
    orderId: order.orderId,
    amount: order.amount,
    currency: order.currency,
    checkoutUrl: order.checkoutUrl,
  };
};

export const verifyCheckout = async (
  userId: string,
  paymentId: string,
  input: VerifyPaymentInput,
) => {
  if (!paymentId || !input.orderId || !input.paymentId || !input.signature) {
    throw new AppError("Payment verification details are required", 400);
  }

  const payment = await Payment.findOne({
    _id: paymentId,
    user: userId,
  });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  if (payment.status === "paid") {
    if (payment.providerPaymentId !== input.paymentId) {
      throw new AppError("Payment has already been processed", 409);
    }

    return {
      status: "paid",
      plan: payment.plan,
      message: "Payment already verified",
    };
  }

  if (payment.status !== "pending") {
    throw new AppError("Payment is not pending", 400);
  }

  if (payment.providerOrderId !== input.orderId) {
    throw new AppError("Invalid payment order", 400);
  }

  const provider = getPaymentProvider(payment.provider);
  const isVerified = await provider.verifyPayment(input);

  if (!isVerified) {
    throw new AppError("Payment verification failed", 400);
  }

  return processSuccessfulPayment({
    paymentRecordId: payment.id,
    providerPaymentId: input.paymentId,
  });
};

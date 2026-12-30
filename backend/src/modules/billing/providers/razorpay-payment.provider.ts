import crypto from "node:crypto";
import Razorpay from "razorpay";
// import { AppError } from "../../../utils/app-error.js";
import type {
  PaymentProvider,
  CreatePaymentInput,
  CreatePaymentResult,
  VerifyPaymentInput,
} from "../payment.types.js";

const getRazorpayInstance = (): Razorpay => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are missing");
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

export const createRazorpayPayment = async (
  input: CreatePaymentInput,
): Promise<CreatePaymentResult> => {
  const razorpay = getRazorpayInstance();

  const order = await razorpay.orders.create({
    amount: Math.round(input.amount * 100),
    currency: input.currency,
    receipt: input.receipt,
  });

  return {
    provider: "razorpay",
    orderId: order.id,
    amount: input.amount,
    currency: input.currency,
    checkoutUrl: null,
  };
};

export const verifyRazorpayPayment = async (
  input: VerifyPaymentInput,
): Promise<boolean> => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keySecret) {
    throw new Error("Razorpay secret is missing");
  }

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");

  const expected = Buffer.from(expectedSignature);
  const received = Buffer.from(input.signature);

  return (
    expected.length === received.length &&
    crypto.timingSafeEqual(expected, received)
  );
};

export const razorpayPaymentProvider: PaymentProvider = {
  createPayment: createRazorpayPayment,
  verifyPayment: verifyRazorpayPayment,
};

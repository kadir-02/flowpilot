import crypto from "node:crypto";
import type {
  PaymentProvider,
  CreatePaymentInput,
  CreatePaymentResult,
  VerifyPaymentInput,
} from "../payment.types.js";

export const createMockPayment = async (
  input: CreatePaymentInput,
): Promise<CreatePaymentResult> => {
  return {
    provider: "mock",
    orderId: `mock_order_${crypto.randomUUID()}`,
    amount: input.amount,
    currency: input.currency,
    checkoutUrl: null,
  };
};

export const verifyMockPayment = async (
  input: VerifyPaymentInput,
): Promise<boolean> => {
  return (
    input.orderId.startsWith("mock_order_") &&
    input.paymentId.startsWith("mock_payment_") &&
    input.signature === "mock_signature"
  );
};

export const mockPaymentProvider: PaymentProvider = {
  createPayment: createMockPayment,
  verifyPayment: verifyMockPayment,
};

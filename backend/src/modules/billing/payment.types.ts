export type PaymentProviderName = "mock" | "razorpay";

export interface CreatePaymentInput {
  amount: number;
  currency: string;
  receipt: string;
}

export interface CreatePaymentResult {
  provider: PaymentProviderName;
  orderId: string;
  amount: number;
  currency: string;
  checkoutUrl: string | null;
}

export interface VerifyPaymentInput {
  orderId: string;
  paymentId: string;
  signature: string;
}

export interface PaymentProvider {
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;

  verifyPayment(input: VerifyPaymentInput): Promise<boolean>;
}

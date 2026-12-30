import type { PaymentProvider, PaymentProviderName } from "./payment.types.js";

import { mockPaymentProvider } from "./providers/mock-payment.provider.js";
import { razorpayPaymentProvider } from "./providers/razorpay-payment.provider.js";

export const getPaymentProvider = (
  providerName?: PaymentProviderName,
): PaymentProvider => {
  const selectedProvider =
    providerName || process.env.PAYMENT_PROVIDER || "mock";

  switch (selectedProvider) {
    case "mock":
      if (process.env.NODE_ENV === "production") {
        throw new Error("Mock payments are disabled in production");
      }
      return mockPaymentProvider;

    case "razorpay":
      return razorpayPaymentProvider;

    default:
      throw new Error(`Unsupported payment provider: ${selectedProvider}`);
  }
};

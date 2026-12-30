import "dotenv/config";
import { getPaymentProvider } from "./payment.factory.js";

const testPaymentProvider = async (): Promise<void> => {
  try {
    const provider = getPaymentProvider();

    console.log("Active payment provider:", provider.constructor.name);

    const order = await provider.createPayment({
      amount: 999,
      currency: "INR",
      receipt: `flowpilot_test_${Date.now()}`,
    });

    console.log("Payment order created:", order);
  } catch (error) {
    console.error("Payment provider test failed:", error);
    process.exitCode = 1;
  }
};

testPaymentProvider();

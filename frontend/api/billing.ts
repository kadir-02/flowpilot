import { http } from "@/coreapi/client";
import type { Checkout, PlanName, Subscription } from "./types";
export const billingApi = {
  subscription: () => http.get<Subscription>("/subscriptions"),
  cancel: () => http.post("/subscriptions/cancel"),
  checkout: (plan: PlanName) =>
    http.post<Checkout>("/billing/checkout", { plan }),
  verify: (b: {
    paymentId: string;
    providerPaymentId: string;
    orderId: string;
    signature: string;
  }) => http.post("/billing/verify", b),
};

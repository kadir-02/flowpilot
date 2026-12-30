
"use client";

import { billingApi } from "@/api/billing";
import type { Checkout, PlanName } from "@/api/types";
import { Alert, Button, useAction, useLoad } from "@/components/ui";
import { CheckCircle2, CreditCard } from "lucide-react";

const PLANS: [PlanName, string, number, string][] = [
  ["free", "Free", 0, "1 website, daily audits"],
  ["pro", "Pro", 999, "10 websites, hourly audits, AI suggestions"],
  ["business", "Business", 2499, "Unlimited websites, every 15 minutes, priority AI"],
];

const loadScript = () =>
  new Promise<void>((ok, fail) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => ok();
    s.onerror = () => fail(new Error("Could not load Razorpay"));
    document.body.appendChild(s);
  });

async function pay(c: Checkout) {
  const base = { paymentId: c.paymentId, orderId: c.orderId };

  if (c.provider === "mock") {
    if (!confirm(`Test payment of ₹${c.amount}. Pay now?`)) return;

    return billingApi.verify({
      ...base,
      providerPaymentId: `mock_payment_${Date.now()}`,
      signature: "mock_signature",
    });
  }

  await loadScript();

  await new Promise((ok, fail) => {
    const Razorpay = (window as any).Razorpay;

    new Razorpay({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      order_id: c.orderId,
      name: "FlowPilot",
      handler: (r: any) =>
        billingApi.verify({
          ...base,
          providerPaymentId: r.razorpay_payment_id,
          signature: r.razorpay_signature,
        }).then(ok, fail),
      modal: { ondismiss: () => ok(null) },
    }).open();
  });
}

export default function Billing() {
  const { data, error, reload } = useLoad(billingApi.subscription);
  const action = useAction();

  const act = (fn: () => Promise<unknown>) =>
    action.run(async () => {
      await fn();
      await reload();
    });

  return (
    <div className="space-y-7">

      {/* Heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Billing
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your subscription and choose the right plan.
        </p>
      </div>

      <Alert>{action.error || error}</Alert>

      {!data ? (
        !error && <p className="text-sm text-slate-500">Loading...</p>
      ) : (
        <>
          {/* Current Subscription */}
          <div className="rounded-2xl border border-[#009286]/10 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#009286]/10 text-[#009286]">
                <CreditCard size={24} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Current Subscription
                </p>

                <h2 className="text-xl font-bold capitalize text-slate-800">
                  {data.plan} Plan
                </h2>
              </div>

              <span className="ml-auto rounded-full bg-[#009286]/10 px-3 py-1 text-xs font-semibold capitalize text-[#009286]">
                {data.status}
              </span>
            </div>

            {data.cancelAtPeriodEnd && data.currentPeriodEnd && (
              <p className="mt-4 text-sm text-red-600">
                Your subscription ends on{" "}
                {new Date(data.currentPeriodEnd).toLocaleDateString()}.
              </p>
            )}
          </div>

          {/* Available Plans */}
          <div>
            <h2 className="mb-4 text-xl font-bold text-slate-800">
              Available Plans
            </h2>

            <div className="grid gap-5 md:grid-cols-3">

              {PLANS.map(([id, name, price, detail]) => {
                const current = data.plan === id;

                return (
                  <div
                    key={id}
                    className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition ${
                      current
                        ? "border-[#009286] ring-1 ring-[#009286]/20"
                        : "border-gray-100 hover:border-[#009286]/40"
                    }`}
                  >

                    {current && (
                      <span className="absolute right-4 top-4 rounded-full bg-[#009286]/10 px-3 py-1 text-xs font-semibold text-[#009286]">
                        Current Plan
                      </span>
                    )}

                    <h3 className="text-xl font-bold text-slate-800">
                      {name}
                    </h3>

                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-[#009286]">
                        ₹{price}
                      </span>

                      {price > 0 && (
                        <span className="text-sm text-slate-500">
                          / month
                        </span>
                      )}
                    </div>

                    <p className="mt-4 min-h-12 text-sm leading-6 text-slate-500">
                      {detail}
                    </p>

                    <div className="my-5 border-t border-gray-100" />

                    <div className="mb-6 flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle2 size={17} className="text-[#009286]" />
                      Included in this plan
                    </div>

                    <div className="mt-auto">
                      {current ? (
                        <div className="rounded-xl bg-[#009286]/10 py-3 text-center text-sm font-semibold text-[#009286]">
                          Current Plan
                        </div>
                      ) : id !== "free" ? (
                        <Button
                          disabled={action.busy}
                          onClick={() =>
                            act(async () =>
                              pay(await billingApi.checkout(id))
                            )
                          }
                          className="!w-full !rounded-xl !bg-[#009286] !text-white hover:!bg-[#007d73]"
                        >
                          {action.busy ? "Please wait..." : `Choose ${name}`}
                        </Button>
                      ) : null}
                    </div>

                  </div>
                );
              })}

            </div>
          </div>

          {/* Cancel Subscription */}
          {data.plan !== "free" && !data.cancelAtPeriodEnd && (
            <div className="flex justify-end">
              <Button
                className="!rounded-xl !bg-red-600 !text-white hover:!bg-red-700"
                onClick={() =>
                  confirm("Cancel your subscription?") &&
                  act(billingApi.cancel)
                }
              >
                Cancel Subscription
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

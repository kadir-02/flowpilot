import crypto from "node:crypto";
import { verifyWebhookSignature } from "../modules/billing/webhook.utils.js";

const rawBody = Buffer.from(
  JSON.stringify({
    event: "payment.captured",
  }),
);

const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

if (!secret) {
  throw new Error("Webhook secret missing");
}

const signature = crypto
  .createHmac("sha256", secret)
  .update(rawBody)
  .digest("hex");

const valid = verifyWebhookSignature(rawBody, signature);

console.log("Valid signature:", valid);

const invalid = verifyWebhookSignature(rawBody, "invalid_signature");

console.log("Invalid signature:", invalid);

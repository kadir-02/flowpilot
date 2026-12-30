import mongoose, { Schema } from "mongoose";
import type { PlanName } from "../plans/plan.types.js";
import type { PaymentProviderName } from "./payment.types.js";

export type PaymentStatus = "pending" | "paid" | "failed";

export interface IPayment {
  user: mongoose.Types.ObjectId;
  plan: PlanName;
  provider: PaymentProviderName;
  providerOrderId: string;
  providerPaymentId: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paidAt: Date | null;
  failureReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    plan: {
      type: String,
      enum: ["free", "pro", "business"],
      required: true,
    },
    provider: {
      type: String,
      enum: ["mock", "razorpay"],
      required: true,
    },
    providerOrderId: {
      type: String,
      required: true,
      unique: true,
    },
    providerPaymentId: {
      type: String,
      default: null,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
    },
    status: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    paidAt: {
      type: Date,
      default: null,
    },
    failureReason: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index(
  { provider: 1, providerPaymentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      providerPaymentId: { $type: "string" },
    },
  },
);

const Payment = mongoose.model<IPayment>("Payment", paymentSchema);

export default Payment;

// import mongoose from "mongoose";
import Subscription from "./subscription.model.js";
import { AppError } from "../../utils/app-error.js";
import type { PlanName } from "../plans/plan.types.js";
import type { ClientSession } from "mongoose";
import User from "../users/user.model.js";
import { sendEmail } from "../email/email.service.js";
import { subscriptionCancellationEmailTemplate } from "../email/email.templates.js";

const getPeriodEnd = (start: Date): Date => {
  const end = new Date(start);
  end.setDate(end.getDate() + 30);
  return end;
};

export const createFreeSubscription = async (userId: string): Promise<void> => {
  const existingSubscription = await Subscription.findOne({
    user: userId,
  });

  if (existingSubscription) return;

  const now = new Date();

  await Subscription.create({
    user: userId,
    plan: "free",
    status: "active",
    currentPeriodStart: now,
    currentPeriodEnd: getPeriodEnd(now),
    cancelAtPeriodEnd: false,
    paymentProvider: "mock",
  });
};

export const getUserSubscription = async (userId: string) => {
  const subscription = await Subscription.findOne({
    user: userId,
  });

  if (!subscription) {
    throw new AppError("Subscription not found", 404);
  }

  return subscription;
};

export const activateSubscription = async (
  userId: string,
  plan: PlanName,
  provider: "mock" | "razorpay",
  session?: ClientSession,
) => {
  const now = new Date();
  const periodEnd = getPeriodEnd(now);

  return Subscription.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        plan,
        status: "active",
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        paymentProvider: provider,
        providerCustomerId: null,
        providerSubscriptionId: null,
      },
    },
    {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
      session,
    },
  );
};

export const cancelSubscription = async (userId: string) => {
  const subscription = await Subscription.findOne({ user: userId });

  if (!subscription) {
    throw new AppError("Subscription not found", 404);
  }

  if (subscription.plan === "free") {
    throw new AppError("Free subscription cannot be cancelled", 400);
  }

  if (subscription.status !== "active") {
    throw new AppError("Subscription is not active", 400);
  }

  if (subscription.cancelAtPeriodEnd) {
    throw new AppError(
      "Subscription is already scheduled for cancellation",
      400,
    );
  }

  subscription.cancelAtPeriodEnd = true;

  await subscription.save();
  try {
    const user = await User.findById(userId);

    if (user && subscription.currentPeriodEnd) {
      const endDate = subscription.currentPeriodEnd.toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        },
      );

      const emailContent = subscriptionCancellationEmailTemplate(
        user.name,
        subscription.plan,
        endDate,
      );

      await sendEmail({
        to: user.email,
        ...emailContent,
      });
    }
  } catch (error) {
    console.error("Subscription cancellation email failed:", error);
  }
  return {
    plan: subscription.plan,
    status: subscription.status,
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    currentPeriodEnd: subscription.currentPeriodEnd,
    message: "Subscription cancellation scheduled successfully",
  };
};

export const expireSubscriptions = async () => {
  const now = new Date();

  const expiredSubscriptions = await Subscription.updateMany(
    {
      plan: { $in: ["pro", "business"] },
      status: "active",
      cancelAtPeriodEnd: true,
      currentPeriodEnd: { $lte: now },
    },
    {
      $set: {
        plan: "free",
        status: "active",
        cancelAtPeriodEnd: false,
        currentPeriodStart: now,
        currentPeriodEnd: getPeriodEnd(now),
        paymentProvider: "mock",
        providerCustomerId: null,
        providerSubscriptionId: null,
      },
    },
  );

  return {
    expiredCount: expiredSubscriptions.modifiedCount,
  };
};

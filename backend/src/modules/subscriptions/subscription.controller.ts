import type { Response, NextFunction } from "express";
import {
  cancelSubscription,
  getUserSubscription,
} from "./subscription.service.js";
import { sendSuccess } from "../../utils/api-response.js";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware.js";

export const cancelSubscriptionController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new Error("Authenticated user not found");
    }

    const result = await cancelSubscription(req.user.userId);

    sendSuccess(res, result.message, {
      plan: result.plan,
      status: result.status,
      cancelAtPeriodEnd: result.cancelAtPeriodEnd,
      currentPeriodEnd: result.currentPeriodEnd,
    });
  } catch (error) {
    next(error);
  }
};

export const getSubscriptionController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new Error("Authenticated user not found");
    }

    const subscription = await getUserSubscription(req.user.userId);

    sendSuccess(res, "Subscription fetched successfully", {
      plan: subscription.plan,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      paymentProvider: subscription.paymentProvider,
    });
  } catch (error) {
    next(error);
  }
};

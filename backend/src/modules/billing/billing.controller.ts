import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware.js";
import { sendSuccess } from "../../utils/api-response.js";
import { AppError } from "../../utils/app-error.js";
import { createCheckout, verifyCheckout } from "./billing.service.js";

export const checkout = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const { plan } = req.body;

    const result = await createCheckout(req.user.userId, plan);

    sendSuccess(res, "Checkout created successfully", result, 201);
  } catch (error) {
    next(error);
  }
};

export const verifyCheckoutHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const { paymentId, orderId, providerPaymentId, signature } = req.body;

    const result = await verifyCheckout(req.user.userId, paymentId, {
      orderId,
      paymentId: providerPaymentId,
      signature,
    });

    sendSuccess(res, "Payment verified successfully", result);
  } catch (error) {
    next(error);
  }
};

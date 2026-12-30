import type { Request, Response, NextFunction } from "express";
import {
  registerUser,
  loginUser,
  refreshUserSession,
  logoutUser,
  forgotPassword,
  verifyPasswordResetOTP,
  resetPassword,
} from "./auth.service.js";
import { sendSuccess } from "../../utils/api-response.js";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware.js";

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    const result = await registerUser({ name, email, password });

    sendSuccess(res, "Account registered successfully", result, 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password } = req.body;

    const result = await loginUser({ email, password });

    sendSuccess(res, "Login successful", result);
  } catch (error) {
    next(error);
  }
};

export const refresh = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    const tokens = await refreshUserSession(refreshToken);

    sendSuccess(res, "Token refreshed successfully", tokens);
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    await logoutUser(refreshToken);

    sendSuccess(res, "Logged out successfully");
  } catch (error) {
    next(error);
  }
};

export const forgotPasswordHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await forgotPassword(req.body.email);

    sendSuccess(
      res,
      "If an account exists with this email, an OTP will be sent.",
    );
  } catch (error) {
    next(error);
  }
};

export const verifyOTP = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, otp } = req.body;

    const result = await verifyPasswordResetOTP(email, otp);

    sendSuccess(res, "OTP verified successfully", result);
  } catch (error) {
    next(error);
  }
};

export const resetPasswordHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, resetToken, newPassword } = req.body;

    await resetPassword(email, resetToken, newPassword);

    sendSuccess(res, "Password reset successfully. Please log in again.");
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new Error("Authenticated user not found");
    }

    sendSuccess(res, "User profile fetched successfully", req.user);
  } catch (error) {
    next(error);
  }
};

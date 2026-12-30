import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware.js";
import { sendSuccess } from "../../utils/api-response.js";
import {
  getUsers,
  updateUserStatus,
  getSubscriptions,
  getJobs,
  isAuditStatus,
} from "./admin.service.js";
import { AppError } from "../../utils/app-error.js";
import { AuditStatus } from "../audits/audit.types.js";

export const listUsers = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    const users = await getUsers(search);

    sendSuccess(res, "Users fetched successfully", users);
  } catch (error) {
    next(error);
  }
};

export const setUserActive = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new Error("Authenticated user not found");
    }

    const { id } = req.params;

    if (typeof id !== "string") {
      throw new AppError("Invalid user ID", 400);
    }

    const user = await updateUserStatus(req.user.userId, id, req.body.isActive);

    sendSuccess(res, "User updated successfully", user);
  } catch (error) {
    next(error);
  }
};

export const listSubscriptions = async (
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const subscriptions = await getSubscriptions();

    sendSuccess(res, "Subscriptions fetched successfully", subscriptions);
  } catch (error) {
    next(error);
  }
};

export const listJobs = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const rawStatus =
      typeof req.query.status === "string" ? req.query.status : undefined;

    let status: AuditStatus | undefined;

    if (rawStatus && rawStatus !== "all") {
      if (!isAuditStatus(rawStatus)) {
        throw new AppError("Invalid audit status", 400);
      }

      status = rawStatus;
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const result = await getJobs(status, page, limit);

    sendSuccess(res, "Jobs fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

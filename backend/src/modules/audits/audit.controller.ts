import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware.js";
import { createAudit, getAuditById } from "./audit.service.js";
import { sendSuccess } from "../../utils/api-response.js";
import { AppError } from "../../utils/app-error.js";
import { getUserAudits } from "./audit.service.js";

export const createAuditController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const { websiteId } = req.body as {
      websiteId?: string;
    };

    if (!websiteId || typeof websiteId !== "string") {
      throw new AppError("Website ID is required", 400);
    }

    const audit = await createAudit(req.user.userId, websiteId);

    sendSuccess(res, "Audit requested successfully", audit, 201);
  } catch (error) {
    next(error);
  }
};

export const getUserAuditsController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const pageValue = req.query.page;
    const limitValue = req.query.limit;

    const page = typeof pageValue === "string" ? Number(pageValue) : 1;

    const limit = typeof limitValue === "string" ? Number(limitValue) : 10;

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      throw new AppError("Invalid pagination parameters", 400);
    }

    const result = await getUserAudits(req.user.userId, page, limit);

    sendSuccess(res, "Audit history fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

export const getAuditByIdController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const auditId = req.params.id;

    if (typeof auditId !== "string") {
      throw new AppError("Invalid audit ID", 400);
    }

    const audit = await getAuditById(req.user.userId, auditId);

    sendSuccess(res, "Audit report fetched successfully", audit);
  } catch (error) {
    next(error);
  }
};

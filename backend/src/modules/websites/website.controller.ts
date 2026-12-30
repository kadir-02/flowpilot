import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware.js";
import {
  createWebsite,
  deleteWebsite,
  getUserWebsites,
  getWebsiteById,
  updateWebsite,
} from "./website.service.js";
import { sendSuccess } from "../../utils/api-response.js";
import { AppError } from "../../utils/app-error.js";

export const createWebsiteController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const website = await createWebsite(req.user.userId, req.body);

    sendSuccess(res, "Website added successfully", website, 201);
  } catch (error) {
    next(error);
  }
};

export const getWebsitesController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const websites = await getUserWebsites(req.user.userId);

    sendSuccess(res, "Websites fetched successfully", websites);
  } catch (error) {
    next(error);
  }
};

export const getWebsiteByIdController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const websiteId = req.params.id;

    if (typeof websiteId !== "string") {
      throw new AppError("Invalid website ID", 400);
    }

    const website = await getWebsiteById(req.user.userId, websiteId);

    sendSuccess(res, "Website fetched successfully", website);
  } catch (error) {
    next(error);
  }
};

export const updateWebsiteController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const websiteId = req.params.id;

    if (typeof websiteId !== "string") {
      throw new AppError("Invalid website ID", 400);
    }

    const website = await updateWebsite(req.user.userId, websiteId, req.body);

    sendSuccess(res, "Website updated successfully", website);
  } catch (error) {
    next(error);
  }
};

export const deleteWebsiteController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const websiteId = req.params.id;

    if (typeof websiteId !== "string") {
      throw new AppError("Invalid website ID", 400);
    }

    await deleteWebsite(req.user.userId, websiteId);

    sendSuccess(res, "Website deleted successfully");
  } catch (error) {
    next(error);
  }
};

import mongoose from "mongoose";
import Audit from "./audit.model.js";
import Website from "../websites/website.model.js";
import { AppError } from "../../utils/app-error.js";

export const createAudit = async (userId: string, websiteId: string) => {
  if (!mongoose.Types.ObjectId.isValid(websiteId)) {
    throw new AppError("Invalid website ID", 400);
  }

  // 1. Check website ownership and active status.
  const website = await Website.findOne({
    _id: websiteId,
    user: userId,
    isActive: true,
  });

  if (!website) {
    throw new AppError("Website not found", 404);
  }

  // 2. Create pending audit.
  const audit = await Audit.create({
    user: userId,
    website: website._id,
    status: "pending",
  });

  return audit;
};

export const getUserAudits = async (
  userId: string,
  page: number,
  limit: number,
) => {
  const skip = (page - 1) * limit;

  const [audits, total] = await Promise.all([
    Audit.find({ user: userId })
      .populate("website", "name url")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Audit.countDocuments({ user: userId }),
  ]);

  return {
    audits,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

export const getAuditById = async (userId: string, auditId: string) => {
  if (!mongoose.Types.ObjectId.isValid(auditId)) {
    throw new AppError("Invalid audit ID", 400);
  }

  const audit = await Audit.findOne({
    _id: auditId,
    user: userId,
  }).populate("website", "name url");

  if (!audit) {
    throw new AppError("Audit not found", 404);
  }

  return audit;
};

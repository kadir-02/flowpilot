import mongoose from "mongoose";
import User from "../users/user.model.js";
import Subscription from "../subscriptions/subscription.model.js";
import RefreshToken from "../../models/refresh-token.model.js";
import { AppError } from "../../utils/app-error.js";
import Audit from "../audits/audit.model.js";
import type { AuditStatus } from "../audits/audit.types.js";

const AUDIT_STATUSES = [
  "pending",
  "processing",
  "completed",
  "failed",
] as const;

export const isAuditStatus = (value: string): value is AuditStatus =>
  (AUDIT_STATUSES as readonly string[]).includes(value);

export const getJobs = async (
  status?: AuditStatus,
  page = 1,
  limit = 20,
) => {
  const filter = status ? { status } : {};

  const [jobs, total] = await Promise.all([
    Audit.find(filter)
      .populate("website", "name url")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Audit.countDocuments(filter),
  ]);

  return {
    items: jobs.map((job) => ({
      _id: String(job._id),
      status: job.status,
      createdAt: job.createdAt,
      durationMs:
        job.startedAt && job.completedAt
          ? new Date(job.completedAt).getTime() -
            new Date(job.startedAt).getTime()
          : null,
      failureReason: job.errorMessage ?? null,
      website: job.website ?? null,
    })),
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getUsers = async (search?: string) => {
  const filter = search
    ? {
        $or: [
          { name: { $regex: escapeRegex(search), $options: "i" } },
          { email: { $regex: escapeRegex(search), $options: "i" } },
        ],
      }
    : {};

  const users = await User.find(filter)
    .select("name email role isActive createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const subscriptions = await Subscription.find({
    user: { $in: users.map((u) => u._id) },
  })
    .select("user plan status")
    .lean();

  const planByUser = new Map(
    subscriptions.map((s) => [String(s.user), s.plan]),
  );

  return users.map((user) => ({
    ...user,
    plan: planByUser.get(String(user._id)) ?? "free",
  }));
};

export const updateUserStatus = async (
  adminId: string,
  userId: string,
  isActive: unknown,
) => {
  if (typeof userId !== "string" || !mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  if (typeof isActive !== "boolean") {
    throw new AppError("isActive must be true or false", 400);
  }

  if (userId === adminId) {
    throw new AppError("You cannot change your own account status", 400);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { isActive },
    { returnDocument: "after" },
  );

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (!isActive) {
    await RefreshToken.updateMany(
      { user: userId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
  }

  return user;
};

export const getSubscriptions = async () => {
  const subscriptions = await Subscription.find()
    .populate("user", "name email")
    .select(
      "user plan status currentPeriodEnd cancelAtPeriodEnd paymentProvider",
    )
    .sort({ currentPeriodEnd: 1 })
    .lean();

  return subscriptions;
};

import Website from "./website.model.js";
import Subscription from "../subscriptions/subscription.model.js";
import { validateWebsiteUrl } from "./website.utils.js";
import { getPlanLimits } from "../plans/plan.config.js";
import { AppError } from "../../utils/app-error.js";
import type {
  CreateWebsiteInput,
  UpdateWebsiteInput,
} from "./website.types.js";
import mongoose from "mongoose";

export const createWebsite = async (
  userId: string,
  input: CreateWebsiteInput,
) => {
  const { name, url } = input;

  // 1. Validate input
  if (!name || !name.trim()) {
    throw new AppError("Website name is required", 400);
  }

  if (!url || !url.trim()) {
    throw new AppError("Website URL is required", 400);
  }

  // 2. Get user's subscription
  const subscription = await Subscription.findOne({ user: userId });

  if (!subscription) {
    throw new AppError("Subscription not found", 404);
  }

  // 3. Get plan limits
  const limits = getPlanLimits(subscription.plan);

  // 4. Count existing active websites
  const websiteCount = await Website.countDocuments({
    user: userId,
    isActive: true,
  });

  if (limits.websiteLimit !== null && websiteCount >= limits.websiteLimit) {
    throw new AppError(
      `Your ${subscription.plan} plan allows only ${limits.websiteLimit} website(s)`,
      403,
    );
  }

  // 5. Validate website URL
  const validatedUrl = await validateWebsiteUrl(url.trim());

  // 6. Save website
  const website = await Website.create({
    user: userId,
    name: name.trim(),
    url: validatedUrl,
  });

  return website;
};

export const getUserWebsites = async (userId: string) => {
  const websites = await Website.find({
    user: userId,
    isActive: true,
  }).sort({ createdAt: -1 });

  return websites;
};

export const getWebsiteById = async (userId: string, websiteId: string) => {
  if (!mongoose.Types.ObjectId.isValid(websiteId)) {
    throw new AppError("Invalid website ID", 400);
  }

  const website = await Website.findOne({
    _id: websiteId,
    user: userId,
    isActive: true,
  });

  if (!website) {
    throw new AppError("Website not found", 404);
  }

  return website;
};

export const updateWebsite = async (
  userId: string,
  websiteId: string,
  input: UpdateWebsiteInput,
) => {
  if (!mongoose.Types.ObjectId.isValid(websiteId)) {
    throw new AppError("Invalid website ID", 400);
  }

  const website = await Website.findOne({
    _id: websiteId,
    user: userId,
    isActive: true,
  });

  if (!website) {
    throw new AppError("Website not found", 404);
  }

  if (input.name !== undefined) {
    if (!input.name.trim()) {
      throw new AppError("Website name cannot be empty", 400);
    }

    website.name = input.name.trim();
  }

  if (input.url !== undefined) {
    if (!input.url.trim()) {
      throw new AppError("Website URL cannot be empty", 400);
    }

    website.url = await validateWebsiteUrl(input.url.trim());
  }

  await website.save();

  return website;
};

export const deleteWebsite = async (userId: string, websiteId: string) => {
  if (!mongoose.Types.ObjectId.isValid(websiteId)) {
    throw new AppError("Invalid website ID", 400);
  }

  const website = await Website.findOne({
    _id: websiteId,
    user: userId,
    isActive: true,
  });

  if (!website) {
    throw new AppError("Website not found", 404);
  }

  website.isActive = false;
  await website.save();

  return website;
};

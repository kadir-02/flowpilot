import mongoose from "mongoose";
import Audit from "../audits/audit.model.js";
import Subscription from "../subscriptions/subscription.model.js";
import { getPlanLimits } from "../plans/plan.config.js";
import { generateAiSuggestions } from "./ai.service.js";
import { AppError } from "../../utils/app-error.js";

export const regenerateAiAnalysis = async (userId: string, auditId: string) => {
  if (!mongoose.Types.ObjectId.isValid(auditId)) {
    throw new AppError("Invalid audit ID", 400);
  }

  const audit = await Audit.findOne({
    _id: auditId,
    user: userId,
    status: "completed",
  });

  if (!audit || !audit.report) {
    throw new AppError("Completed audit not found", 404);
  }

  const subscription = await Subscription.findOne({
    user: userId,
  });

  if (!subscription) {
    throw new AppError("Subscription not found", 404);
  }

  const planLimits = getPlanLimits(subscription.plan);

  if (!planLimits.aiEnabled) {
    throw new AppError(
      "AI suggestions are available only on Pro and Business plans",
      403,
    );
  }

  const aiAnalysis = await generateAiSuggestions(audit.report);

  audit.aiAnalysis = aiAnalysis;
  await audit.save();

  return audit.aiAnalysis;
};

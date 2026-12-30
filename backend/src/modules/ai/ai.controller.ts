import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware.js";
import { regenerateAiAnalysis } from "./ai-analysis.service.js";
import { sendSuccess } from "../../utils/api-response.js";
import { AppError } from "../../utils/app-error.js";

export const regenerateAiAnalysisController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const auditId = req.params.auditId;

  if (typeof auditId !== "string") {
    throw new AppError("Invalid audit ID", 400);
  }

  const aiAnalysis = await regenerateAiAnalysis(req.user.userId, auditId);

  return sendSuccess(res, "AI suggestions generated successfully", aiAnalysis);
};

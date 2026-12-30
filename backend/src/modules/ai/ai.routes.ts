import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import { regenerateAiAnalysisController } from "./ai.controller.js";

const router = Router();

router.post(
  "/:auditId/regenerate",
  authMiddleware,
  regenerateAiAnalysisController,
);

export default router;

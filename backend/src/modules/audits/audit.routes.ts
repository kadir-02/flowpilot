import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import {
  createAuditController,
  getAuditByIdController,
  getUserAuditsController,
} from "./audit.controller.js";

const router = Router();

router.post("/", authMiddleware, createAuditController);
router.get("/", authMiddleware, getUserAuditsController);
router.get("/:id", authMiddleware, getAuditByIdController);

export default router;

import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import {
  createWebsiteController,
  getWebsitesController,
  getWebsiteByIdController,
  updateWebsiteController,
  deleteWebsiteController,
} from "./website.controller.js";

const router = Router();

router.post("/", authMiddleware, createWebsiteController);
router.get("/", authMiddleware, getWebsitesController);
router.get("/:id", authMiddleware, getWebsiteByIdController);
router.put("/:id", authMiddleware, updateWebsiteController);
router.delete("/:id", authMiddleware, deleteWebsiteController);

export default router;

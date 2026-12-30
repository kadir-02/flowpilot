import { Router } from "express";
import { cancelSubscriptionController, getSubscriptionController } from "./subscription.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authMiddleware, getSubscriptionController);
router.post("/cancel", authMiddleware, cancelSubscriptionController);

export default router;

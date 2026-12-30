import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import { checkout, verifyCheckoutHandler } from "./billing.controller.js";
import { handleRazorpayWebhook } from "./webhook.controller.js";

const router = Router();

router.post("/webhook", handleRazorpayWebhook);
router.post("/checkout", authMiddleware, checkout);
router.post("/verify", authMiddleware, verifyCheckoutHandler);

export default router;

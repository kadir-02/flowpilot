import { Router } from "express";
import {
  register,
  login,
  refresh,
  logout,
  forgotPasswordHandler,
  verifyOTP,
  resetPasswordHandler,
  getMe,
} from "./auth.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/forgot-password", forgotPasswordHandler);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPasswordHandler);
router.get("/me", authMiddleware, getMe);

export default router;

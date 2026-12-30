import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import adminMiddleware from "../../middlewares/admin.middleware.js";
import {
  listUsers,
  setUserActive,
  listSubscriptions,
  listJobs,
} from "./admin.controller.js";

const router = Router();

router.use(authMiddleware, adminMiddleware);

router.get("/users", listUsers);
router.patch("/users/:id", setUserActive);
router.get("/subscriptions", listSubscriptions);
router.get("/jobs", listJobs);

export default router;
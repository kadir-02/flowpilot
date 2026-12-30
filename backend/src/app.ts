import express from "express";
import cors from "cors";
import helmet from "helmet";
import { sendSuccess } from "./utils/api-response.js";
import notFoundMiddleware from "./middlewares/not-found.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import authRoutes from "./modules/auth/auth.routes.js";
import billingRoutes from "./modules/billing/billing.routes.js";
import subscriptionRoutes from "./modules/subscriptions/subscription.routes.js";
import websiteRoutes from "./modules/websites/website.routes.js";
import auditRoutes from "./modules/audits/audit.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use("/api/billing/webhook", express.raw({ type: "application/json" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  return sendSuccess(res, "FlowPilot API is running");
});
app.use("/api/auth", authRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/websites", websiteRoutes);
app.use("/api/audits", auditRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;

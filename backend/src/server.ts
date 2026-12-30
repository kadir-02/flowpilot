import "dotenv/config";
import app from "./app.js";
import connectDatabase from "./config/database.js";
import { startAuditScheduler } from "./modules/audits/audit-scheduler.service.js";

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();
    startAuditScheduler();
    app.listen(PORT, () => {
      console.log(`api running on port ${PORT}`);
    });
  } catch (error) {
    console.error("server startup failed:", error);
    process.exit(1);
  }
};

startServer();

import cron from "node-cron";
import Website from "../websites/website.model.js";
import Subscription from "../subscriptions/subscription.model.js";
import Audit from "./audit.model.js";
import { getPlanLimits } from "../plans/plan.config.js";
import { createAudit } from "./audit.service.js";
import { executeAudit } from "./audit-execution.service.js";

let isSchedulerRunning = false;

const processScheduledAudits = async (): Promise<void> => {
  if (isSchedulerRunning) return;

  isSchedulerRunning = true;

  try {
    // Run audits requested manually through POST /audits.
    for (const pending of await Audit.find({ status: "pending" }).sort({
      createdAt: 1,
    })) {
      await executeAudit(pending._id.toString()).catch(console.error);
    }

    const websites = await Website.find({ isActive: true });

    for (const website of websites) {
      try {
        const subscription = await Subscription.findOne({
          user: website.user,
        });

        if (!subscription) continue;

        const planLimits = getPlanLimits(subscription.plan);
        const intervalMs = planLimits.auditIntervalMinutes * 60 * 1000;

        const latestAudit = await Audit.findOne({
          website: website._id,
        }).sort({ createdAt: -1 });

        // Do not create another audit while one is running.
        if (
          latestAudit &&
          ["pending", "processing"].includes(latestAudit.status)
        ) {
          continue;
        }

        // Wait until the plan's audit interval has elapsed.
        if (
          latestAudit &&
          Date.now() - latestAudit.createdAt.getTime() < intervalMs
        ) {
          continue;
        }

        const audit = await createAudit(
          website.user.toString(),
          website._id.toString(),
        );

        await executeAudit(audit._id.toString());
      } catch (error) {
        console.error(
          `Scheduled audit failed for website ${website._id}:`,
          error,
        );
      }
    }
  } catch (error) {
    console.error("Audit scheduler error:", error);
  } finally {
    isSchedulerRunning = false;
  }
};

export const startAuditScheduler = (): void => {
  cron.schedule("* * * * *", () => {
    void processScheduledAudits();
  });

  console.log("Audit scheduler started");
};

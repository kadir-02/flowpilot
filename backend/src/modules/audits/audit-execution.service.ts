import mongoose from "mongoose";
import Audit from "./audit.model.js";
import Website from "../websites/website.model.js";
import { crawlWebsite } from "./multi-page-crawler.service.js";
import { generateAuditReport } from "./audit-scoring.service.js";
import { AppError } from "../../utils/app-error.js";
import { checkSiteFiles } from "./site-checks.service.js";
import Subscription from "../subscriptions/subscription.model.js";
import { getPlanLimits } from "../plans/plan.config.js";
import { generateAiSuggestions } from "../ai/ai.service.js";
import User from "../users/user.model.js";
import { sendEmail } from "../email/email.service.js";
import { auditCompletedEmailTemplate } from "../email/email.templates.js";

export const executeAudit = async (auditId: string) => {
  if (!mongoose.Types.ObjectId.isValid(auditId)) {
    throw new AppError("Invalid audit ID", 400);
  }

  // 1. Find and claim a pending audit.
  const audit = await Audit.findOneAndUpdate(
    {
      _id: auditId,
      status: "pending",
    },
    {
      $set: {
        status: "processing",
        startedAt: new Date(),
        errorMessage: null,
      },
    },
    { returnDocument: "after" },
  );

  if (!audit) {
    throw new AppError("Audit not found or is already being processed", 404);
  }

  try {
    // 2. Find the website belonging to this audit's user.
    const website = await Website.findOne({
      _id: audit.website,
      user: audit.user,
      isActive: true,
    });

    if (!website) {
      throw new AppError("Website not found or inactive", 404);
    }

    // 3. Crawl homepage and internal pages.
    const [crawlResult, siteChecks] = await Promise.all([
      crawlWebsite(website.url),
      checkSiteFiles(website.url),
    ]);

    if (crawlResult.pages.length === 0) {
      throw new AppError("Unable to crawl any website pages", 400);
    }

    // 4. Generate the audit report.
    const report = generateAuditReport(crawlResult.pages, siteChecks);

    // Generate AI suggestions only for plans with AI enabled.
    const subscription = await Subscription.findOne({
      user: audit.user,
    });

    if (subscription) {
      const planLimits = getPlanLimits(subscription.plan);

      if (planLimits.aiEnabled) {
        try {
          audit.aiAnalysis = await generateAiSuggestions(report);
        } catch (error) {
          // AI failure should not fail the actual website audit.
          console.error("AI analysis failed:", error);
          audit.aiAnalysis = null;
        }
      }
    }

    // 5. Save completed audit.
    audit.report = report;
    audit.status = "completed";
    audit.completedAt = new Date();

    await audit.save();

    try {
      const user = await User.findById(audit.user);

      if (user) {
        const emailContent = auditCompletedEmailTemplate(
          user.name,
          website.name,
          report.overallScore,
        );

        await sendEmail({
          to: user.email,
          ...emailContent,
        });
      }
    } catch (error) {
      console.error("Audit completion email failed:", error);
    }

    return audit;
  } catch (error) {
    // 6. Save failure information.
    audit.status = "failed";
    audit.errorMessage =
      error instanceof Error ? error.message : "Audit execution failed";

    audit.completedAt = new Date();

    await audit.save();

    throw error;
  }
};

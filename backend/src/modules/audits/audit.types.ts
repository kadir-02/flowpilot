import type { Types } from "mongoose";
import { AiAnalysis } from "../ai/ai.types.js";

export type AuditStatus = "pending" | "processing" | "completed" | "failed";

export interface AuditIssue {
  title: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  recommendation: string;
}

export interface AuditCategory {
  score: number;
  issues: AuditIssue[];
}

export interface PageAuditResult {
  url: string;
  statusCode: number | null;
  responseTime: number;
  pageSize: number;
  title: string | null;
  metaDescription: string | null;
  h1Count: number;
  headingCount: number;
  imageCount: number;
  imagesWithoutAlt: number;
  internalLinks: number;
  structuredDataCount: number;
}

export interface AuditReport {
  overallScore: number;
  siteChecks: SiteChecks;
  categories: {
    seo: AuditCategory;
    performance: AuditCategory;
    security: AuditCategory;
    technical: AuditCategory;
  };
  pages: PageAuditResult[];
}

export interface IAudit {
  user: Types.ObjectId;
  website: Types.ObjectId;
  status: AuditStatus;
  startedAt: Date | null;
  completedAt: Date | null;
  report: AuditReport | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
  aiAnalysis: AiAnalysis | null;
}
export interface SiteChecks {
  robotsTxtExists: boolean;
  sitemapXmlExists: boolean;
}

import mongoose, { Schema } from "mongoose";
import type {
  IAudit,
  AuditIssue,
  AuditCategory,
  PageAuditResult,
  AuditReport
} from "./audit.types.js";
import { AiAnalysis, AiSuggestion } from "../ai/ai.types.js";

const aiSuggestionSchema = new Schema<AiSuggestion>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      required: true,
    },
    recommendation: { type: String, required: true },
  },
  { _id: false },
);

const aiAnalysisSchema = new Schema<AiAnalysis>(
  {
    summary: {
      type: String,
      required: true,
    },
    suggestions: {
      type: [aiSuggestionSchema],
      default: [],
    },
  },
  { _id: false },
);

const auditIssueSchema = new Schema<AuditIssue>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: {
      type: String,
      enum: ["critical", "high", "medium", "low"],
      required: true,
    },
    recommendation: { type: String, required: true },
  },
  { _id: false },
);

const auditCategorySchema = new Schema<AuditCategory>(
  {
    score: { type: Number, required: true, min: 0, max: 100 },
    issues: { type: [auditIssueSchema], default: [] },
  },
  { _id: false },
);

const pageAuditResultSchema = new Schema<PageAuditResult>(
  {
    url: { type: String, required: true },
    statusCode: { type: Number, default: null },
    responseTime: { type: Number, required: true },
    pageSize: { type: Number, required: true },
    title: { type: String, default: null },
    metaDescription: { type: String, default: null },
    h1Count: { type: Number, required: true },
    headingCount: { type: Number, required: true },
    imageCount: { type: Number, required: true },
    imagesWithoutAlt: { type: Number, required: true },
    internalLinks: { type: Number, required: true },
    structuredDataCount: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { _id: false },
);

const siteChecksSchema = new Schema(
  {
    robotsTxtExists: {
      type: Boolean,
      required: true,
    },
    sitemapXmlExists: {
      type: Boolean,
      required: true,
    },
  },
  { _id: false },
);

const auditReportSchema = new Schema<AuditReport>(
  {
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    siteChecks: {
      type: siteChecksSchema,
      required: true,
    },
    categories: {
      seo: { type: auditCategorySchema, required: true },
      performance: { type: auditCategorySchema, required: true },
      security: { type: auditCategorySchema, required: true },
      technical: { type: auditCategorySchema, required: true },
    },
    pages: { type: [pageAuditResultSchema], default: [] },
  },
  { _id: false },
);

const auditSchema = new Schema<IAudit>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    website: {
      type: Schema.Types.ObjectId,
      ref: "Website",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    report: { type: auditReportSchema, default: null },
    errorMessage: { type: String, default: null },
    aiAnalysis: { type: aiAnalysisSchema, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

auditSchema.index({ user: 1, createdAt: -1 });
auditSchema.index({ website: 1, createdAt: -1 });
auditSchema.index({ status: 1, createdAt: 1 });

const Audit = mongoose.model<IAudit>("Audit", auditSchema);

export default Audit;

import type {
  AuditIssue,
  AuditCategory,
  PageAuditResult,
  AuditReport,
} from "./audit.types.js";
import type { SiteChecks } from "./audit.types.js";

const createCategory = (issues: AuditIssue[]): AuditCategory => {
  const deductions: Record<AuditIssue["severity"], number> = {
    critical: 25,
    high: 15,
    medium: 8,
    low: 3,
  };

  const totalDeduction = issues.reduce(
    (total, issue) => total + deductions[issue.severity],
    0,
  );

  return {
    score: Math.max(0, 100 - totalDeduction),
    issues,
  };
};

const analyzeSeo = (pages: PageAuditResult[]): AuditCategory => {
  const issues: AuditIssue[] = [];

  for (const page of pages) {
    if (!page.title) {
      issues.push({
        title: "Missing page title",
        description: `${page.url} does not have a title tag.`,
        severity: "high",
        recommendation: "Add a descriptive and unique title tag.",
      });
    } else if (page.title.length > 60) {
      issues.push({
        title: "Title is too long",
        description: `${page.url} has a title longer than 60 characters.`,
        severity: "low",
        recommendation: "Keep the page title concise and descriptive.",
      });
    }

    if (!page.metaDescription) {
      issues.push({
        title: "Missing meta description",
        description: `${page.url} does not have a meta description.`,
        severity: "medium",
        recommendation: "Add a unique meta description for this page.",
      });
    }

    if (page.h1Count === 0) {
      issues.push({
        title: "Missing H1 heading",
        description: `${page.url} does not have an H1 heading.`,
        severity: "medium",
        recommendation: "Add one clear H1 heading describing the page.",
      });
    } else if (page.h1Count > 1) {
      issues.push({
        title: "Multiple H1 headings",
        description: `${page.url} has more than one H1 heading.`,
        severity: "low",
        recommendation: "Use one primary H1 heading per page.",
      });
    }

    if (page.imagesWithoutAlt > 0) {
      issues.push({
        title: "Images missing alt text",
        description: `${page.url} has ${page.imagesWithoutAlt} image(s) without alt text.`,
        severity: "medium",
        recommendation: "Add meaningful alt attributes to informative images.",
      });
    }
  }

  return createCategory(issues);
};

const analyzePerformance = (pages: PageAuditResult[]): AuditCategory => {
  const issues: AuditIssue[] = [];

  for (const page of pages) {
    if (page.responseTime > 3000) {
      issues.push({
        title: "Slow server response",
        description: `${page.url} took ${page.responseTime}ms to respond.`,
        severity: "high",
        recommendation: "Improve server performance, caching, and hosting.",
      });
    } else if (page.responseTime > 1500) {
      issues.push({
        title: "Response time could improve",
        description: `${page.url} took ${page.responseTime}ms to respond.`,
        severity: "medium",
        recommendation: "Optimize backend processing and caching.",
      });
    }

    if (page.pageSize > 2 * 1024 * 1024) {
      issues.push({
        title: "Large HTML document",
        description: `${page.url} HTML size exceeds 2 MB.`,
        severity: "high",
        recommendation: "Reduce unnecessary HTML and optimize page content.",
      });
    } else if (page.pageSize > 1024 * 1024) {
      issues.push({
        title: "HTML document could be smaller",
        description: `${page.url} HTML size exceeds 1 MB.`,
        severity: "medium",
        recommendation: "Remove unnecessary markup and reduce HTML size.",
      });
    }
  }

  return createCategory(issues);
};

const analyzeSecurity = (pages: PageAuditResult[]): AuditCategory => {
  const issues: AuditIssue[] = [];

  for (const page of pages) {
    if (new URL(page.url).protocol !== "https:") {
      issues.push({
        title: "HTTPS is not enabled",
        description: `${page.url} uses an insecure HTTP connection.`,
        severity: "critical",
        recommendation: "Enable HTTPS and redirect HTTP traffic to HTTPS.",
      });
    }
  }

  return createCategory(issues);
};

const analyzeTechnical = (
  pages: PageAuditResult[],
  siteChecks: SiteChecks,
): AuditCategory => {
  const issues: AuditIssue[] = [];

  for (const page of pages) {
    if (page.statusCode !== 200) {
      issues.push({
        title: "Unexpected HTTP status",
        description: `${page.url} returned status ${page.statusCode}.`,
        severity: "high",
        recommendation: "Ensure important pages return HTTP 200.",
      });
    }

    if (page.headingCount === 0) {
      issues.push({
        title: "No headings found",
        description: `${page.url} does not contain heading elements.`,
        severity: "low",
        recommendation: "Use semantic headings to structure page content.",
      });
    }

    if (page.structuredDataCount === 0) {
      issues.push({
        title: "Structured data missing",
        description: `${page.url} does not contain JSON-LD structured data.`,
        severity: "low",
        recommendation:
          "Add relevant Schema.org structured data using JSON-LD where appropriate.",
      });
    }
  }

  if (!siteChecks.robotsTxtExists) {
    issues.push({
      title: "robots.txt missing",
      description: "The website does not have an accessible robots.txt file.",
      severity: "medium",
      recommendation:
        "Create a robots.txt file to guide search engine crawlers.",
    });
  }

  if (!siteChecks.sitemapXmlExists) {
    issues.push({
      title: "sitemap.xml missing",
      description: "The website does not have an accessible sitemap.xml file.",
      severity: "medium",
      recommendation:
        "Create an XML sitemap to help search engines discover your pages.",
    });
  }

  return createCategory(issues);
};

export const generateAuditReport = (
  pages: PageAuditResult[],
  siteChecks: SiteChecks,
): AuditReport => {
  if (pages.length === 0) {
    throw new Error("Cannot generate an audit report without pages.");
  }

  const seo = analyzeSeo(pages);
  const performance = analyzePerformance(pages);
  const security = analyzeSecurity(pages);
  const technical = analyzeTechnical(pages, siteChecks);

  const overallScore = Math.round(
    (seo.score + performance.score + security.score + technical.score) / 4,
  );

  return {
    overallScore,
    siteChecks,
    categories: {
      seo,
      performance,
      security,
      technical,
    },
    pages,
  };
};

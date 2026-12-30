import { crawlPage } from "./crawler.service.js";
import type { PageAuditResult } from "./audit.types.js";
import { AppError } from "../../utils/app-error.js";
import { getRobotsChecker } from "./robots.service.js";

interface MultiPageCrawlResult {
  pages: PageAuditResult[];
  failedPages: {
    url: string;
    error: string;
  }[];
}

export const crawlWebsite = async (
  websiteUrl: string,
): Promise<MultiPageCrawlResult> => {
  const pages: PageAuditResult[] = [];
  const failedPages: MultiPageCrawlResult["failedPages"] = [];

  const visitedUrls = new Set<string>();

  const normalizeUrl = (value: string): string => {
    const url = new URL(value);
    url.hash = "";

    if (url.pathname !== "/") {
      url.pathname = url.pathname.replace(/\/+$/, "");
    }

    return url.toString();
  };

  let homepageUrl: string;

  try {
    homepageUrl = normalizeUrl(websiteUrl);
  } catch {
    throw new AppError("Invalid website URL", 400);
  }

  const baseOrigin = new URL(homepageUrl).origin;
  const isAllowed = await getRobotsChecker(websiteUrl);
  const urlsToVisit: string[] = [homepageUrl];

  const maxPages = 6;

  while (
    urlsToVisit.length > 0 &&
    pages.length + failedPages.length < maxPages
  ) {
    const currentUrl = urlsToVisit.shift();

    if (!currentUrl) break;

    const normalizedUrl = normalizeUrl(currentUrl);

    if (visitedUrls.has(normalizedUrl)) {
      continue;
    }

    visitedUrls.add(normalizedUrl);

    try {
      if (!isAllowed(normalizedUrl)) {
        continue;
      }

      const { result, internalLinks } = await crawlPage(normalizedUrl);
      pages.push(result);

      for (const link of internalLinks) {
        if (
          pages.length + urlsToVisit.length + failedPages.length >=
          maxPages
        ) {
          break;
        }

        const normalizedLink = normalizeUrl(link);

        if (
          new URL(normalizedLink).origin === baseOrigin &&
          !visitedUrls.has(normalizedLink) &&
          !urlsToVisit.includes(normalizedLink)
        ) {
          urlsToVisit.push(normalizedLink);
        }
      }
    } catch (error) {
      failedPages.push({
        url: normalizedUrl,
        error:
          error instanceof Error ? error.message : "Unable to crawl this page",
      });
    }
  }

  return {
    pages,
    failedPages,
  };
};

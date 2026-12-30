import axios from "axios";
import * as cheerio from "cheerio";
import { URL } from "node:url";
import type { PageAuditResult } from "./audit.types.js";
import { AppError } from "../../utils/app-error.js";

interface CrawledPage {
  result: PageAuditResult;
  internalLinks: string[];
}

export const crawlPage = async (pageUrl: string): Promise<CrawledPage> => {
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(pageUrl);
  } catch {
    throw new AppError("Invalid page URL", 400);
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new AppError("Only HTTP and HTTPS URLs are allowed", 400);
  }

  const startTime = Date.now();

  try {
    const response = await axios.get<string>(parsedUrl.toString(), {
      timeout: 10000,
      maxContentLength: 5 * 1024 * 1024,
      maxBodyLength: 5 * 1024 * 1024,
      maxRedirects: 0,
      responseType: "text",
      headers: {
        "User-Agent": "FlowPilotBot/1.0",
        Accept: "text/html",
      },
    });

    const responseTime = Date.now() - startTime;
    const html = response.data;

    const contentType = response.headers["content-type"];

    if (
      typeof contentType !== "string" ||
      !contentType.toLowerCase().includes("text/html")
    ) {
      throw new AppError("URL does not return an HTML page", 400);
    }

    const $ = cheerio.load(html);
    const structuredDataCount = $('script[type="application/ld+json"]').length;

    const title = $("title").first().text().trim() || null;

    const metaDescription =
      $('meta[name="description"]').attr("content")?.trim() || null;

    const h1Count = $("h1").length;
    const headingCount = $("h1, h2, h3, h4, h5, h6").length;

    const imageCount = $("img").length;

    const imagesWithoutAlt = $("img").filter((_, element) => {
      const alt = $(element).attr("alt");
      return alt === undefined || alt.trim() === "";
    }).length;

    const baseUrl = parsedUrl.origin;
    const internalLinks = new Set<string>();

    $("a[href]").each((_, element) => {
      const href = $(element).attr("href");

      if (!href) return;

      try {
        const linkUrl = new URL(href, parsedUrl);

        if (
          linkUrl.origin === baseUrl &&
          ["http:", "https:"].includes(linkUrl.protocol)
        ) {
          linkUrl.hash = "";
          internalLinks.add(linkUrl.toString());
        }
      } catch {
        // Ignore malformed links.
      }
    });

    const result: PageAuditResult = {
      url: parsedUrl.toString(),
      statusCode: response.status,
      responseTime,
      pageSize: Buffer.byteLength(html, "utf8"),
      title,
      metaDescription,
      h1Count,
      headingCount,
      imageCount,
      imagesWithoutAlt,
      internalLinks: internalLinks.size,
      structuredDataCount,
    };

    return {
      result,
      internalLinks: Array.from(internalLinks),
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        throw new AppError("Website request timed out", 408);
      }

      if (error.response) {
        throw new AppError(
          `Website returned status ${error.response.status}`,
          400,
        );
      }
    }

    throw new AppError("Unable to crawl this webpage", 400);
  }
};

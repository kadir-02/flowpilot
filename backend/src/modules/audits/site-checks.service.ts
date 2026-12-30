import axios from "axios";

interface SiteChecksResult {
  robotsTxtExists: boolean;
  sitemapXmlExists: boolean;
}

export const checkSiteFiles = async (
  websiteUrl: string,
): Promise<SiteChecksResult> => {
  const baseUrl = new URL(websiteUrl);

  const robotsUrl = new URL("/robots.txt", baseUrl).toString();
  const defaultSitemapUrl = new URL("/sitemap.xml", baseUrl).toString();

  let robotsTxtExists = false;
  let sitemapXmlExists = false;
  let declaredSitemapUrl: string | null = null;

  try {
    const response = await axios.get<string>(robotsUrl, {
      timeout: 5000,
      maxRedirects: 0,
      responseType: "text",
      headers: {
        "User-Agent": "FlowPilotBot/1.0",
      },
    });

    robotsTxtExists = response.status === 200;

    const sitemapLine = response.data
      .split(/\r?\n/)
      .find((line) => /^\s*sitemap\s*:/i.test(line));

    if (sitemapLine) {
      const sitemapValue = sitemapLine.split(":").slice(1).join(":").trim();

      if (sitemapValue) {
        declaredSitemapUrl = new URL(sitemapValue, baseUrl).toString();
      }
    }
  } catch {
    robotsTxtExists = false;
  }

  const sitemapUrl = declaredSitemapUrl || defaultSitemapUrl;

  try {
    const response = await axios.get(sitemapUrl, {
      timeout: 5000,
      maxRedirects: 0,
      maxContentLength: 2 * 1024 * 1024,
      responseType: "text",
      headers: {
        "User-Agent": "FlowPilotBot/1.0",
      },
    });

    sitemapXmlExists =
      response.status === 200 &&
      typeof response.data === "string" &&
      response.data.trim().startsWith("<?xml");
  } catch {
    sitemapXmlExists = false;
  }

  return {
    robotsTxtExists,
    sitemapXmlExists,
  };
};

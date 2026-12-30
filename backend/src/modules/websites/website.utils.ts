import dns from "node:dns/promises";
import { AppError } from "../../utils/app-error.js";

export const validateWebsiteUrl = async (input: string): Promise<string> => {
  let parsedUrl: URL;

  // 1. Validate URL format
  try {
    parsedUrl = new URL(input);
  } catch {
    throw new AppError("Please enter a valid website URL", 400);
  }

  // 2. Allow only HTTP and HTTPS
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new AppError("Only HTTP and HTTPS websites are allowed", 400);
  }

  // 3. Reject credentials and local/private hostnames
  if (
    parsedUrl.username ||
    parsedUrl.password ||
    parsedUrl.hostname === "localhost" ||
    !parsedUrl.hostname.includes(".")
  ) {
    throw new AppError("Please enter a public website URL", 400);
  }

  // 4. Resolve domain
  try {
    await dns.lookup(parsedUrl.hostname);
  } catch {
    throw new AppError("Website domain does not exist", 400);
  }

  // 5. Check whether website is reachable
  try {
    const response = await fetch(parsedUrl.toString(), {
      method: "GET",
      signal: AbortSignal.timeout(10000),
      headers: {
        "User-Agent": "FlowPilotBot/1.0",
      },
    });

    if (!response.ok) {
      throw new AppError(
        `Website is not accessible. Status: ${response.status}`,
        400,
      );
    }

    return parsedUrl.toString();
  } catch (error) {
    if (error instanceof AppError) throw error;

    throw new AppError("Website is unreachable or timed out", 400);
  }
};

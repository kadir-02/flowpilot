import axios from "axios";
import robotsParser from "robots-parser";

const USER_AGENT = "FlowPilotBot";

export const getRobotsChecker = async (websiteUrl: string) => {
  const robotsUrl = new URL("/robots.txt", websiteUrl).toString();

  try {
    const response = await axios.get<string>(robotsUrl, {
      timeout: 5000,
      maxRedirects: 0,
      responseType: "text",
      headers: {
        "User-Agent": USER_AGENT,
      },
    });

    const robots = robotsParser(robotsUrl, response.data);

    return (pageUrl: string): boolean => {
      return robots.isAllowed(pageUrl, USER_AGENT) !== false;
    };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return () => true;
    }

    throw new Error("Unable to retrieve robots.txt");
  }
};

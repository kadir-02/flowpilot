import Groq from "groq-sdk";
import type { AuditReport } from "../audits/audit.types.js";
import type { AiAnalysisResult } from "./ai.types.js";
import { AppError } from "../../utils/app-error.js";

export const generateAiSuggestions = async (
  report: AuditReport,
): Promise<AiAnalysisResult> => {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL;

  if (!apiKey || !model) {
    throw new AppError("Groq AI configuration is missing", 500);
  }

  try {
    const groq = new Groq({ apiKey });

    const response = await groq.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: `
You are an expert website SEO and performance auditor.

Analyze the provided website audit report.

Return only valid JSON with this exact structure:
{
  "summary": "Short overall audit summary",
  "suggestions": [
    {
      "title": "Suggestion title",
      "description": "Explain the identified problem",
      "priority": "high",
      "recommendation": "Specific action to fix it"
    }
  ]
}

Rules:
- Priority must be high, medium, or low.
- Focus on practical and actionable improvements.
- Base suggestions only on the supplied audit data.
- Do not invent website problems.
- Return a maximum of 10 suggestions.
          `,
        },
        {
          role: "user",
          content: JSON.stringify(report),
        },
      ],
      response_format: {
        type: "json_object",
      },
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new AppError("Groq returned an empty response", 502);
    }

    const result = JSON.parse(content) as AiAnalysisResult;

    if (
      typeof result.summary !== "string" ||
      !Array.isArray(result.suggestions) ||
      !result.suggestions.every(
        (item) =>
          typeof item.title === "string" &&
          typeof item.description === "string" &&
          ["high", "medium", "low"].includes(item.priority) &&
          typeof item.recommendation === "string",
      )
    ) {
      throw new AppError("Groq returned an invalid AI response", 502);
    }

    return result;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Groq AI error:", error);

    throw new AppError("Unable to generate AI suggestions", 502);
  }
};

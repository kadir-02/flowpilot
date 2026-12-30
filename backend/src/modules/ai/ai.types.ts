export interface AiAnalysisResult {
  summary: string;
  suggestions: AiSuggestion[];
}

export interface AiSuggestion {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  recommendation: string;
}

export interface AiAnalysis {
  summary: string;
  suggestions: AiSuggestion[];
}

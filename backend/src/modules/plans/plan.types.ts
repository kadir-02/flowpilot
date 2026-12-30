export type PlanName = "free" | "pro" | "business";

export interface PlanConfig {
  name: PlanName;
  displayName: string;
  price: number;
  websiteLimit: number | null;
  auditIntervalMinutes: number;
  aiEnabled: boolean;
  priorityQueue: boolean;
}

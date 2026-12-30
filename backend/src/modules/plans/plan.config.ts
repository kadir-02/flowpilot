import type { PlanConfig, PlanName } from "./plan.types.js";

export const PLANS: Record<PlanName, PlanConfig> = {
  free: {
    name: "free",
    displayName: "Free",
    price: 0,
    websiteLimit: 1,
    auditIntervalMinutes: 1440,
    aiEnabled: false,
    priorityQueue: false,
  },

  pro: {
    name: "pro",
    displayName: "Pro",
    price: 999,
    websiteLimit: 10,
    auditIntervalMinutes: 60,
    aiEnabled: true,
    priorityQueue: false,
  },

  business: {
    name: "business",
    displayName: "Business",
    price: 2499,
    websiteLimit: null,
    auditIntervalMinutes: 15,
    aiEnabled: true,
    priorityQueue: true,
  },
};

export const getPlan = (planName: PlanName): PlanConfig => {
  return PLANS[planName];
};

export const getPlanLimits = (planName: PlanName) => {
  const plan = getPlan(planName);

  return {
    websiteLimit: plan.websiteLimit,
    auditIntervalMinutes: plan.auditIntervalMinutes,
    aiEnabled: plan.aiEnabled,
    priorityQueue: plan.priorityQueue,
  };
};

export type PlanName = "free" | "pro" | "business";
export type User = { name: string; email: string; role: "user" | "admin" };

export type Website = {
  _id: string;
  name: string;
  url: string;
  isActive: boolean;
};

export type Issue = {
  title: string;
  description: string;
  severity: string;
  recommendation: string;
};

export type Audit = {
  _id: string;
  website: { _id: string; name: string; url: string };
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
  errorMessage: string | null;
  report: {
    overallScore: number;
    categories: Record<string, { score: number; issues: Issue[] }>;
  } | null;
  aiAnalysis: {
    summary: string;
    suggestions: { title: string; priority: string; recommendation: string }[];
  } | null;
};

export type Subscription = {
  plan: PlanName;
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
};

export type Checkout = {
  paymentId: string;
  provider: "mock" | "razorpay";
  orderId: string;
  amount: number;
  currency: string;
};

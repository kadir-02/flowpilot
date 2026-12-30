import { http } from "@/coreapi/client";
import type { User } from "./types";

export type PlanName = "free" | "pro" | "business";

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pages: number;
};

export type AdminUser = User & {
  _id: string;
  isActive: boolean;
  plan: PlanName;
};

export type AdminSubscription = {
  _id: string;
  plan: PlanName;
  status: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd: boolean;
  paymentProvider: string;
  user?: {
    _id: string;
    name: string;
    email: string;
  } | null;
};

export type AdminJob = {
  _id: string;
  status: string;
  createdAt: string;
  durationMs?: number | null;
  failureReason?: string | null;
  website?: {
    _id: string;
    name: string;
    url: string;
  } | null;
};

export const adminApi = {
  users: () => http.get<AdminUser[]>("/admin/users"),
  subscriptions: () => http.get<AdminSubscription[]>("/admin/subscriptions"),
  jobs: (page = 1, limit = 20) =>
    http.get<Paginated<AdminJob>>(`/admin/jobs?page=${page}&limit=${limit}`),
  setActive: (id: string, isActive: boolean) =>
    http.patch(`/admin/users/${id}`, { isActive }),
};

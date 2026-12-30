import { http } from "@/coreapi/client";
import type { Audit } from "./types";
export const auditsApi = {
  list: () => http.get<{ audits: Audit[] }>("/audits?limit=100"),
  run: (websiteId: string) => http.post("/audits", { websiteId }),
  regenerateAi: (id: string) => http.post(`/ai/${id}/regenerate`),
};

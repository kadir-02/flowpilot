import { http } from "@/coreapi/client";
import type { Website } from "./types";
type Input = { name: string; url: string };
export const websitesApi = {
  list: () => http.get<Website[]>("/websites"),
  get: (id: string) => http.get<Website>(`/websites/${id}`),
  create: (b: Input) => http.post<Website>("/websites", b),
  update: (id: string, b: Input) => http.put<Website>(`/websites/${id}`, b),
  remove: (id: string) => http.delete(`/websites/${id}`),
};

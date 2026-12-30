import { http } from "@/coreapi/client";
import {
  clearTokens,
  getTokens,
  setTokens,
  type Tokens,
} from "@/coreapi/tokens";
import type { User } from "./types";

type Session = { user: User; tokens: Tokens };
const start = (s: Session) => {
  setTokens(s.tokens);
  return s.user;
};

export const authApi = {
  login: (b: { email: string; password: string }) =>
    http.post<Session>("/auth/login", b).then(start),
  register: (b: { name: string; email: string; password: string }) =>
    http.post<Session>("/auth/register", b).then(start),
  me: () => http.get<User>("/auth/me"),
  logout: () =>
    http
      .post("/auth/logout", { refreshToken: getTokens()?.refreshToken })
      .finally(clearTokens),
  forgot: (email: string) => http.post("/auth/forgot-password", { email }),
  verifyOtp: (email: string, otp: string) =>
    http.post<{ resetToken: string }>("/auth/verify-otp", { email, otp }),
  reset: (b: { email: string; resetToken: string; newPassword: string }) =>
    http.post("/auth/reset-password", b),
};

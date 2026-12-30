export type Tokens = { accessToken: string; refreshToken: string };
const KEY = "flowpilot.tokens";
export const getTokens = (): Tokens | null => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; }
};
export const setTokens = (t: Tokens) => localStorage.setItem(KEY, JSON.stringify(t));
export const clearTokens = () => localStorage.removeItem(KEY);

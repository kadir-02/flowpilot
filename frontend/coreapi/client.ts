import { clearTokens, getTokens, setTokens, type Tokens } from "./tokens";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function send<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getTokens()?.accessToken;
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok)
    throw new ApiError(json?.message ?? "Request failed", res.status);
  return json.data as T;
}

let refreshing: Promise<void> | null = null;
const refresh = () =>
  (refreshing ??= send<Tokens>("POST", "/auth/refresh", {
    refreshToken: getTokens()?.refreshToken,
  })
    .then(setTokens)
    .finally(() => {
      refreshing = null;
    }));

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  try {
    return await send<T>(method, path, body);
  } catch (e) {
    const expired =
      e instanceof ApiError &&
      e.status === 401 &&
      getTokens() &&
      !path.startsWith("/auth/log");
    if (!expired) throw e;
    try {
      await refresh();
    } catch (err) {
      clearTokens();
      location.href = "/login";
      throw err;
    }
    return send<T>(method, path, body);
  }
}

export const http = {
  get: <T>(p: string) => request<T>("GET", p),
  post: <T>(p: string, b?: unknown) => request<T>("POST", p, b),
  put: <T>(p: string, b?: unknown) => request<T>("PUT", p, b),
  patch: <T>(p: string, b?: unknown) => request<T>("PATCH", p, b),
  delete: <T>(p: string) => request<T>("DELETE", p),
};

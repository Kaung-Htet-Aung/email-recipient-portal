const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002";

const ACCESS_KEY = "erp_access";
const REFRESH_KEY = "erp_refresh";
const USER_KEY = "erp_user";

export class ApiError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

export function getAccessToken(): string | null {
  if (!hasWindow()) return null;
  return window.localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (!hasWindow()) return null;
  return window.localStorage.getItem(REFRESH_KEY);
}

export function persistSession(data: {
  accessToken: string;
  refreshToken: string;
  user: unknown;
}): void {
  if (!hasWindow()) return;
  window.localStorage.setItem(ACCESS_KEY, data.accessToken);
  window.localStorage.setItem(REFRESH_KEY, data.refreshToken);
  window.localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

export function clearSession(): void {
  if (!hasWindow()) return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.localStorage.removeItem("erp_token");
}

async function tryRefresh(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${API_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    persistSession(data);
    return true;
  } catch {
    return false;
  }
}

function redirectToLogin(): void {
  if (!hasWindow()) return;
  clearSession();
  if (window.location.pathname !== "/login") {
    window.location.replace(
      `/login?next=${encodeURIComponent(window.location.pathname)}`,
    );
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  allowRetry = true,
): Promise<T> {
  const token = getAccessToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers,
  });

  if (
    res.status === 401 &&
    allowRetry &&
    !path.startsWith("/auth/login") &&
    !path.startsWith("/auth/refresh") &&
    (await tryRefresh())
  ) {
    return request<T>(path, options, false);
  }

  if (res.status === 401 && !path.startsWith("/auth/login") && !path.startsWith("/auth/refresh")) {
    redirectToLogin();
  }

  if (!res.ok) {
    let message = "Something went wrong";
    try {
      const body = await res.json();
      if (Array.isArray(body.message)) {
        message = body.message.join(", ");
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // ignore
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

export { API_URL };

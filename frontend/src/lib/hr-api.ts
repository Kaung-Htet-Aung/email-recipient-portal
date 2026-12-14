import { api as client, ApiError } from "@/lib/api-client";

function hrPath(path: string): string {
  return path.startsWith("/") ? `/hr${path}` : `/hr/${path}`;
}

export const api = {
  get: <T>(path: string): Promise<T> => client.get<T>(hrPath(path)),
  post: <T>(path: string, body?: unknown): Promise<T> =>
    client.post<T>(hrPath(path), body),
  put: <T>(path: string, body?: unknown): Promise<T> =>
    client.put<T>(hrPath(path), body),
  patch: <T>(path: string, body?: unknown): Promise<T> =>
    client.patch<T>(hrPath(path), body),
  delete: <T>(path: string): Promise<T> => client.delete<T>(hrPath(path)),
};

export { ApiError };

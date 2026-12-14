"use client";

import { create } from "zustand";
import { api, clearSession, getRefreshToken, persistSession } from "@/lib/api-client";
import type { AdminUser, LoginResponse } from "@/types";

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  hydrated: boolean;
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => Promise<void>;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  hydrated: false,

  hydrate: () => {
    if (typeof window === "undefined") return;
    const token = window.localStorage.getItem("erp_access");
    const userRaw = window.localStorage.getItem("erp_user");
    let user: AdminUser | null = null;
    if (userRaw) {
      try {
        const parsed = JSON.parse(userRaw) as AdminUser;
        if (parsed && typeof parsed.id === "number" && Array.isArray(parsed.apps)) {
          user = parsed;
        }
      } catch {
        user = null;
      }
    }
    if (!token || !user) {
      clearSession();
      set({ token: null, user: null, hydrated: true });
      return;
    }
    set({ token, user, hydrated: true });
  },

  login: async (email, password) => {
    const data = await api.post<LoginResponse>("/auth/login", {
      email,
      password,
    });
    persistSession(data);
    set({ token: data.accessToken, user: data.user, hydrated: true });
    return data.user;
  },

  logout: async () => {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      await api
        .post("/auth/logout", { refreshToken })
        .catch(() => undefined);
    }
    clearSession();
    set({ token: null, user: null, hydrated: true });
  },
}));

import { api } from "@/lib/api-client";
import type { DashboardStats } from "@/types";

export const dashboardService = {
  getStats: () => api.get<DashboardStats>("/dashboard"),
};

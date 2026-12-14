import type { AppCode, UserAppAccess } from "@/types";

export const APP_HOME: Record<AppCode, string> = {
  EMAIL_PORTAL: "/dashboard",
  EMPLOYEE_MASTER: "/employees",
};

export const APP_LABEL: Record<AppCode, string> = {
  EMAIL_PORTAL: "Workflow",
  EMPLOYEE_MASTER: "Employee Master",
};

export function appHome(appCode: AppCode | null | undefined): string {
  return appCode ? APP_HOME[appCode] : "/login";
}

export function defaultHome(apps: UserAppAccess[] | undefined, fallback?: AppCode | null): string {
  if (!apps || apps.length === 0) {
    return appHome(fallback);
  }
  const defaultApp = apps.find((app) => app.isDefault)?.appCode ?? apps[0].appCode;
  return appHome(defaultApp);
}

export function appForPath(pathname: string): AppCode | null {
  if (
    pathname === "/employees" ||
    pathname.startsWith("/employees/") ||
    pathname === "/masters" ||
    pathname.startsWith("/masters/") ||
    pathname === "/audit" ||
    pathname.startsWith("/audit/")
  ) {
    return "EMPLOYEE_MASTER";
  }
  if (
    pathname === "/dashboard" ||
    pathname === "/members" ||
    pathname.startsWith("/mail-lists") ||
    pathname === "/applications" ||
    pathname === "/departments" ||
    pathname === "/users" ||
    pathname.startsWith("/users/") ||
    pathname === "/audit-logs"
  ) {
    return "EMAIL_PORTAL";
  }
  return null;
}

export function hasAppAccess(apps: UserAppAccess[] | undefined, appCode: AppCode): boolean {
  return Boolean(apps?.some((app) => app.appCode === appCode));
}

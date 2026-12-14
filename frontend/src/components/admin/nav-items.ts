import {
  LayoutDashboard,
  Boxes,
  Building2,
  Users,
  ListOrdered,
  ScrollText,
  Database,
  UserCog,
  Clock,
  type LucideIcon,
} from "lucide-react";
import type { AppCode } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  section: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const emailNavItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, section: "Configure" },
  { href: "/members", label: "Members", icon: Users, section: "Configure" },
  { href: "/mail-lists", label: "Approver Lists", icon: ListOrdered, section: "Configure" },
  { href: "/applications", label: "Applications", icon: Boxes, section: "Configure" },
  { href: "/departments", label: "Departments", icon: Building2, section: "Configure" },
  { href: "/users", label: "Users", icon: UserCog, section: "Administration" },
  { href: "/audit-logs", label: "Audit Logs", icon: ScrollText, section: "Administration" },
];

export const employeeNavItems: NavItem[] = [
  { href: "/employees", label: "Employees", icon: Users, section: "Workforce" },
  { href: "/masters", label: "Masters", icon: Database, section: "Workforce" },
  { href: "/audit", label: "Employee Audit", icon: Clock, section: "Administration" },
];

export function navItemsForApp(appCode: AppCode | null): NavItem[] {
  if (appCode === "EMPLOYEE_MASTER") {
    return employeeNavItems;
  }
  if (appCode === "EMAIL_PORTAL") {
    return emailNavItems;
  }
  return [];
}

export function navGroupsForApp(appCode: AppCode | null): NavGroup[] {
  const items = navItemsForApp(appCode);
  const labels = [...new Set(items.map((item) => item.section))];
  return labels.map((label) => ({
    label,
    items: items.filter((item) => item.section === label),
  }));
}

export function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
}

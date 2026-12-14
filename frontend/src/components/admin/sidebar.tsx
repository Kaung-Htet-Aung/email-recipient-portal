"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import { isNavItemActive, navGroupsForApp } from "./nav-items";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth";
import { APP_HOME, APP_LABEL, appForPath } from "@/lib/apps";
import type { AppCode } from "@/types";

export function Sidebar({ open }: { open: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const currentApp = appForPath(pathname) ?? user?.defaultApp ?? null;
  const groups = navGroupsForApp(currentApp);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <aside
      id="admin-sidebar"
      inert={!open}
      className={cn(
        "hidden shrink-0 overflow-hidden border-r border-gray-200 bg-white transition-[width] duration-300 ease-in-out motion-reduce:transition-none md:flex",
        open ? "w-[260px]" : "w-0",
      )}
    >
      <div className="flex w-[260px] flex-col">
        <div className="flex items-center gap-2.5 p-6 pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center">
            <Image src="/images/logo2.png" alt="" width={36} height={36} />
          </div>
          <div className="min-w-0 leading-tight">
           
          <p className="truncate text-base font-bold text-gray-900">
              {currentApp ? APP_LABEL[currentApp] : "System"}
            </p>
          </div>
        </div>

  

        {user && user.apps.length > 1 && (
          <div className="px-3 pt-2">
            <p className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Applications
            </p>
            <div className="space-y-1">
              {user.apps.map((app) => {
                const code = app.appCode as AppCode;
                const active = code === currentApp;
                return (
                  <Link
                    key={app.appCode}
                    href={APP_HOME[code]}
                    className={cn(
                      "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-brand text-white"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                    )}
                  >
                    {APP_LABEL[code]}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <nav
          className="flex-1 overflow-y-auto px-3 py-2"
          aria-label="Main navigation"
        >
          {groups.map((group) => (
            <div key={group.label} className="pb-2">
              <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isNavItemActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-brand text-white"
                          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {item.label}
                      {active && <ChevronDown className="ml-auto h-4 w-4" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-auto border-t border-gray-100 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </div>
    </aside>
  );
}

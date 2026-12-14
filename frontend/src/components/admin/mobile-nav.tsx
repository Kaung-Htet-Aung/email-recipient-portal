"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import {
  isNavItemActive,
  navGroupsForApp,
  navItemsForApp,
} from "./nav-items";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth";
import { APP_HOME, APP_LABEL, appForPath } from "@/lib/apps";
import { Button } from "@/components/ui/button";
import type { AppCode } from "@/types";

export function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const currentApp = appForPath(pathname) ?? user?.defaultApp ?? null;
  const groups = navGroupsForApp(currentApp);
  const activeHref = navItemsForApp(currentApp).find((item) =>
    isNavItemActive(pathname, item.href),
  )?.href;
  const activeLinkRef = useRef<HTMLAnchorElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    activeLinkRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, pathname]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 md:hidden",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
      aria-hidden={!open}
    >
      <div
        className={cn(
          "absolute inset-0 bg-black/50 transition-opacity",
          open ? "opacity-100" : "opacity-0",
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        inert={!open}
        className={cn(
          "absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col bg-card shadow-lg transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center">
              <Image src="/images/logo2.png" alt="" width={36} height={36} />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold">Document Management</p>
              <p className="text-xs text-muted-foreground">
                {currentApp ? APP_LABEL[currentApp] : "System"}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {user && user.apps.length > 1 && (
          <div className="border-b px-2 py-3">
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Applications
            </p>
            <div className="space-y-0.5">
              {user.apps.map((app) => {
                const code = app.appCode as AppCode;
                const active = code === currentApp;
                return (
                  <Link
                    key={app.appCode}
                    href={APP_HOME[code]}
                    onClick={onClose}
                    className={cn(
                      "flex items-center rounded-md border-l-[3px] px-2.5 py-2 text-sm transition-colors",
                      active
                        ? "border-brand bg-brand-soft font-semibold text-brand"
                        : "border-transparent font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground",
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
          className="flex-1 overflow-y-auto p-2"
          aria-label="Main navigation"
        >
          {groups.map((group) => (
            <div key={group.label} className="pb-3 last:pb-0">
              <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isNavItemActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      ref={
                        active && item.href === activeHref
                          ? activeLinkRef
                          : undefined
                      }
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center gap-2.5 rounded-md border-l-[3px] py-2.5 pl-2.5 pr-3 text-sm transition-colors",
                        active
                          ? "border-brand bg-brand-soft font-semibold text-brand"
                          : "border-transparent font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

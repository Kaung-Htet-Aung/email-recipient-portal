"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Boxes,
  ListOrdered,
  Users,
  Building2,
  MailCheck,
  MailX,
  UserX,
  UserCheck,
} from "lucide-react";
import { dashboardService } from "@/services/dashboard";
import { Breadcrumb, Card, PageHeader, Skeleton } from "@/components/hr/ui";
import { EMAIL_LIST_CODE_LABELS, type EmailListCode } from "@/lib/email-list-codes";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardService.getStats,
  });

  if (isLoading || !data) {
    return <DashboardSkeleton />;
  }

  const stats = [
    { label: "Applications", value: data.counts.applications, icon: Boxes },
    { label: "Approver Lists", value: data.counts.emailLists, icon: ListOrdered },
    { label: "Recipients", value: data.counts.recipients, icon: Users },
    { label: "Departments", value: data.counts.departments, icon: Building2 },
    { label: "Active Approver Lists", value: data.counts.activeLists, icon: MailCheck },
    { label: "Inactive Approver Lists", value: data.counts.inactiveLists, icon: MailX },
    { label: "Active Recipients", value: data.counts.activeRecipients, icon: UserCheck },
    { label: "Inactive Recipients", value: data.counts.inactiveRecipients, icon: UserX },
  ];

  return (
    <div className="space-y-4">
      <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Dashboard" }]} />
      <PageHeader
        title="Dashboard"
        subtitle="Overview of applications, recipients and approver lists"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {stat.label}
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e8f3ed] text-[#006838]">
                <stat.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Recent activity
        </h2>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card title="Recent Approver Lists">
          <ul className="divide-y divide-slate-100">
            {data.recentLists.map((list) => (
              <li key={list.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {EMAIL_LIST_CODE_LABELS[list.code as EmailListCode] ?? list.code}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {list.application?.name} · {list.code}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-500">
                  {list._count?.recipients ?? 0} recipients
                </span>
              </li>
            ))}
            {data.recentLists.length === 0 && (
              <li className="py-4 text-sm text-slate-500">No approver lists created yet.</li>
            )}
          </ul>
        </Card>

        <Card title="Recent Recipients">
          <ul className="divide-y divide-slate-100">
            {data.recentRecipients.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{r.name}</p>
                  <p className="truncate text-xs text-slate-500">{r.email}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-500">
                  {r.department?.name ?? "No department"}
                </span>
              </li>
            ))}
            {data.recentRecipients.length === 0 && (
              <li className="py-4 text-sm text-slate-500">No recipients created yet.</li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Dashboard" }]} />
      <PageHeader title="Dashboard" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-9 w-9 rounded-lg" />
            </div>
            <Skeleton className="mt-3 h-9 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}

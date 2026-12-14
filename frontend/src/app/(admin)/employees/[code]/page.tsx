"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  Mail,
  MapPin,
  Pencil,
  UserRound,
} from "lucide-react";
import { api, ApiError } from "@/lib/hr-api";
import type { EmployeeDetail } from "@/lib/hr-types";
import { Avatar, Breadcrumb, ErrorBox, TableSkeleton } from "@/components/hr/ui";
import { Tabs, type TabItem } from "@/components/hr/employees/tabs";
import { employeeStatus, StatusPill } from "@/components/hr/employees/status";

type TabId = "personal" | "employment" | "dates";

const TABS: TabItem<TabId>[] = [
  { id: "personal", label: "Personal" },
  { id: "employment", label: "Employment" },
  { id: "dates", label: "Dates" },
];

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-slate-900">{value ?? "—"}</dd>
    </div>
  );
}

function displayRef(r: { code: string; name: string } | null): string | null {
  return r ? r.name : null;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EmployeeDetailPage() {
  const { code } = useParams<{ code: string }>();
  const [tab, setTab] = useState<TabId>("personal");
  const [copied, setCopied] = useState(false);

  const detailQuery = useQuery({
    queryKey: ["employee", code],
    queryFn: () => api.get<EmployeeDetail>(`/employees/${code}`),
  });

  async function copyEmail(email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      return;
    }
  }

  if (detailQuery.isLoading) {
    return (
      <div className="-m-6 min-h-full space-y-4 bg-slate-50 p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <TableSkeleton rows={10} cols={2} />
        </div>
      </div>
    );
  }
  if (detailQuery.isError) {
    return (
      <div className="-m-6 min-h-full space-y-4 bg-slate-50 p-6">
        <ErrorBox message={(detailQuery.error as ApiError).message ?? "Not found"} />
        <Link
          href="/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#006838] hover:text-[#00542d]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to employees
        </Link>
      </div>
    );
  }
  const emp = detailQuery.data!;
  if (!emp) {
    return (
      <div className="-m-6 min-h-full space-y-4 bg-slate-50 p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-base font-semibold text-slate-800">Employee not found</p>
          <p className="mt-1 text-sm text-slate-500">No employee exists with code {code}.</p>
          <Link
            href="/employees"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#006838] px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#00542d]"
          >
            Back to employees
          </Link>
        </div>
      </div>
    );
  }

  const status = employeeStatus(emp.employeeType);

  return (
    <div className="-m-6 min-h-full space-y-4 bg-slate-50 p-6">
      <Breadcrumb
        items={[
          { label: "Home", href: "/dashboard" },
          { label: "Employees", href: "/employees" },
          { label: emp.name },
        ]}
      />

      {/* Profile header */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-20 bg-gradient-to-r from-[#006838] to-[#0a8a4d]" />
        <div className="px-5 pb-5">
          <div className="-mt-9 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <span className="rounded-full ring-4 ring-white">
                <Avatar name={emp.name} size="lg" />
              </span>
              <div className="pb-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900">{emp.name}</h1>
                  <StatusPill status={status} />
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                  <span className="font-mono text-xs tabular-nums">{emp.employeeCode}</span>
                  {emp.employeeType && (
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" />
                      {emp.employeeType.name}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {emp.officeLocation?.name ?? emp.department.name}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pb-0.5">
              <Link
                href="/employees"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Link>
              <Link
                href={`/employees/${emp.employeeCode}/edit`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#006838] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#00542d]"
              >
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
            {emp.email ? (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-slate-400" />
                <a href={`mailto:${emp.email}`} className="hover:text-[#006838] hover:underline">
                  {emp.email}
                </a>
                <button
                  type="button"
                  onClick={() => copyEmail(emp.email!)}
                  aria-label="Copy email"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Mail className="h-4 w-4" />
                No email on file
              </span>
            )}
            {emp.position && (
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="h-4 w-4 text-slate-400" />
                {emp.position.name}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Details with tabs */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="px-4 pt-2">
          <Tabs tabs={TABS} value={tab} onChange={setTab} />
        </div>

        <div className="p-5">
          {tab === "personal" && (
            <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Full name" value={emp.name} />
              <Field label="Email" value={emp.email} />
              <Field label="Phone" value={emp.phone} />
              <Field label="Address" value={emp.address} />
              <Field label="Date of birth" value={emp.dateOfBirth?.slice(0, 10)} />
              <Field label="Gender" value={displayRef(emp.gender)} />
            </dl>
          )}

          {tab === "employment" && (
            <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Department" value={emp.department.name} />
              <Field label="Position" value={displayRef(emp.position)} />
              <Field label="Job grade" value={displayRef(emp.jobGrade)} />
              <Field label="Employee type" value={displayRef(emp.employeeType)} />
              <Field label="Employee category" value={displayRef(emp.employeeCategory)} />
              <Field label="Area" value={displayRef(emp.area)} />
              <Field label="Office location" value={displayRef(emp.officeLocation)} />
              <Field
                label="Section head"
                value={
                  emp.sectionHead ? (
                    <Link
                      href={`/employees/${emp.sectionHead.employeeCode}`}
                      className="text-[#006838] hover:text-[#00542d] hover:underline"
                    >
                      {emp.sectionHead.name}
                    </Link>
                  ) : null
                }
              />
            </dl>
          )}

          {tab === "dates" && (
            <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Start working date" value={emp.startWorkingDate?.slice(0, 10)} />
              <Field label="End working date" value={emp.endWorkingDate?.slice(0, 10)} />
              <Field label="Created" value={formatDate(emp.createdAt)} />
              <Field label="Last updated" value={formatDate(emp.updatedAt)} />
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}

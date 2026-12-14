import type { Ref } from "@/lib/hr-types";

// Mirrors the backend's TERMINATED_TYPE_CODES rule: holders of these employee
// types count as terminated rather than active.
const TERMINATED_TYPE_CODES = new Set(["RESIGN", "TERMINATE"]);

export type EmployeeStatus = "ACTIVE" | "TERMINATED";

export function employeeStatus(employeeType: Ref | null): EmployeeStatus {
  return employeeType && TERMINATED_TYPE_CODES.has(employeeType.code.toUpperCase())
    ? "TERMINATED"
    : "ACTIVE";
}

const STATUS_STYLES: Record<EmployeeStatus, { label: string; className: string; dot: string }> = {
  ACTIVE: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  TERMINATED: {
    label: "Terminated",
    className: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
  },
};

export function StatusPill({ status }: { status: EmployeeStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${s.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

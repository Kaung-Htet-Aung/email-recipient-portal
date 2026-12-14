"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Building2,
  ChevronsUpDown,
  IdCard,
  Mail,
  MapPin,
  UserRound,
} from "lucide-react";
import type { EmployeeListItem } from "@/lib/hr-types";
import { Avatar } from "@/components/hr/ui";

type SortField = "name" | "employeeCode";

type Props = {
  employees: EmployeeListItem[];
  selected: Set<string>;
  onToggleOne: (code: string) => void;
  onToggleAll: () => void;
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSort: (field: SortField) => void;
};

function Checkbox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={label}
      className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#006838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006838]"
    />
  );
}

function SortHeader({
  field,
  label,
  sortBy,
  sortOrder,
  onSort,
  className,
}: {
  field: SortField;
  label: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSort: (field: SortField) => void;
  className?: string;
}) {
  const active = sortBy === field;
  return (
    <th className={`sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 text-left ${className ?? ""}`}>
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider transition-colors hover:text-slate-700 ${
          active ? "text-slate-700" : "text-slate-400"
        }`}
      >
        {label}
        {active ? (
          sortOrder === "asc" ? (
            <ArrowUp className="h-3 w-3" />
          ) : (
            <ArrowDown className="h-3 w-3" />
          )
        ) : (
          <ChevronsUpDown className="h-3 w-3 opacity-50" />
        )}
      </button>
    </th>
  );
}

function EmployeeInfoCard({ employee }: { employee: EmployeeListItem }) {
  const location = employee.officeLocation?.name ?? employee.department.name;
  return (
    <div className="w-72 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
      <div className="px-4 pb-3 pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Section head
        </p>
        {employee.sectionHead ? (
          <div className="mt-2 flex items-center gap-2.5">
            <Avatar name={employee.sectionHead.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {employee.sectionHead.name}
              </p>
              <p className="truncate text-xs text-slate-400">
                {employee.sectionHead.employeeCode} · {employee.sectionHead.department?.name ?? "-"}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-2 flex items-center gap-2.5 text-sm text-slate-400">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-800">
              <UserRound className="h-4 w-4" />
            </span>
            No section head assigned
          </div>
        )}
      </div>

      <div className="space-y-1.5 border-t border-slate-700/70 px-4 py-3 text-sm text-slate-300">
        <p className="flex items-center gap-2 truncate px-1 py-1">
          <Briefcase className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">{employee.employeeType?.name ?? "-"}</span>
        </p>
        {employee.email ? (
          <p className="flex items-center gap-2 truncate px-1 py-1">
            <Mail className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{employee.email}</span>
          </p>
        ) : (
          <p className="flex items-center gap-2 px-1 py-1 text-slate-500">
            <Mail className="h-4 w-4 shrink-0" />
            No email on file
          </p>
        )}
        <p className="flex items-center gap-2 truncate px-1 py-1">
          <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">{location}</span>
        </p>
      </div>
    </div>
  );
}

function EmployeeIdentity({ employee }: { employee: EmployeeListItem }) {
  const location = employee.officeLocation?.name ?? employee.department.name;
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);

  function show() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) setPos({ top: rect.bottom, left: rect.left });
    setOpen(true);
  }

  function hide() {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (rect) setPos({ top: rect.bottom, left: rect.left });
    };
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open]);

  return (
    <div className="flex items-center gap-3">
      <Avatar name={employee.name} />
      <div className="min-w-0">
        <Link
          ref={triggerRef}
          href={`/employees/${employee.employeeCode}`}
          className="block truncate text-sm font-semibold text-slate-900 hover:text-[#006838] hover:underline"
          onMouseEnter={show}
          onMouseLeave={hide}
          onFocus={show}
          onBlur={hide}
        >
          {employee.name}
        </Link>
        {open && pos && typeof document !== "undefined"
          ? createPortal(
              <div
                className="fixed z-50"
                style={{ top: pos.top, left: pos.left }}
                onMouseEnter={show}
                onMouseLeave={hide}
              >
                <EmployeeInfoCard employee={employee} />
              </div>,
              document.body,
            )
          : null}
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
          <span className="font-mono tabular-nums text-slate-400">{employee.employeeCode}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            <span className="truncate">{location}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function Meta({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-sm text-slate-600">
      <span className="shrink-0 text-slate-400">{icon}</span>
      <span className="truncate">{value}</span>
    </span>
  );
}

export function EmployeeTable({
  employees,
  selected,
  onToggleOne,
  onToggleAll,
  sortBy,
  sortOrder,
  onSort,
}: Props) {
  const allSelected = employees.length > 0 && employees.every((e) => selected.has(e.employeeCode));
  const someSelected = !allSelected && employees.some((e) => selected.has(e.employeeCode));

  return (
    <>
      {/* Desktop table */}
      <div className="hidden h-full min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:flex">
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="sticky top-0 z-10 w-12 border-b border-slate-200 bg-slate-50 px-4 py-3">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={onToggleAll}
                    label="Select all employees on this page"
                  />
                </th>
                <SortHeader
                  field="name"
                  label="Employee"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={onSort}
                  className="w-[36%]"
                />
                <th className="sticky top-0 z-10 w-[16%] border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Type
                </th>
                <th className="sticky top-0 z-10 w-[28%] border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Department
                </th>
                <th className="sticky top-0 z-10 w-[20%] border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Position
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((employee) => {
                const isSelected = selected.has(employee.employeeCode);
                return (
                  <tr
                    key={employee.employeeCode}
                    className={`transition-colors ${
                      isSelected ? "bg-[#e8f3ed]" : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => onToggleOne(employee.employeeCode)}
                        label={`Select ${employee.name}`}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <EmployeeIdentity employee={employee} />
                    </td>
                    <td className="px-4 py-3.5">
                      <Meta
                        icon={<Briefcase className="h-4 w-4" />}
                        value={employee.employeeType?.name ?? "-"}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <Meta
                        icon={<Building2 className="h-4 w-4" />}
                        value={employee.department.name}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <Meta
                        icon={<IdCard className="h-4 w-4" />}
                        value={employee.position?.name ?? "-"}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

        </div>
      </div>


      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {employees.map((employee) => {
          const isSelected = selected.has(employee.employeeCode);
          return (
            <div
              key={employee.employeeCode}
              className={`rounded-xl border p-4 shadow-sm ${
                isSelected ? "border-[#006838]/30 bg-[#e8f3ed]" : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <EmployeeIdentity employee={employee} />
                <Checkbox
                  checked={isSelected}
                  onChange={() => onToggleOne(employee.employeeCode)}
                  label={`Select ${employee.name}`}
                />
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-2 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <Briefcase className="h-4 w-4 text-slate-400" />
                  {employee.employeeType?.name ?? "-"}
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  {employee.department.name}
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <IdCard className="h-4 w-4 text-slate-400" />
                  {employee.position?.name ?? "—"}
                </div>
              </dl>

            </div>
          );
        })}
      </div>
    </>
  );
}

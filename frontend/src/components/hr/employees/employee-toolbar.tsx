"use client";

import type { Master } from "@/lib/hr-types";
import { SearchableSelect } from "@/components/hr/searchable-select";
import { SearchInput } from "@/components/hr/ui";

export function EmployeeToolbar({
  departments,
  employeeTypes,
  department,
  onDepartmentChange,
  employeeType,
  onEmployeeTypeChange,
  pageSize,
  onPageSizeChange,
  search,
  onSearchChange,
  hasFilters,
  onClear,
}: {
  departments: Master[];
  employeeTypes: Master[];
  department: string;
  onDepartmentChange: (v: string) => void;
  employeeType: string;
  onEmployeeTypeChange: (v: string) => void;
  pageSize: number;
  onPageSizeChange: (v: number) => void;
  search: string;
  onSearchChange: (v: string) => void;
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm xl:flex-row xl:items-center xl:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Filter by
        </span>
        <div className="w-full shrink-0 sm:w-44">
          <SearchableSelect
            variant="toolbar"
            value={department}
            options={departments.map((d) => ({ value: d.code, label: d.name }))}
            onChange={onDepartmentChange}
            placeholder="All departments"
            clearLabel="All departments"
          />
        </div>
        <div className="w-full shrink-0 sm:w-44">
          <SearchableSelect
            variant="toolbar"
            value={employeeType}
            options={employeeTypes.map((d) => ({ value: d.code, label: d.name }))}
            onChange={onEmployeeTypeChange}
            placeholder="All employee types"
            clearLabel="All employee types"
          />
        </div>
        <select
          value={String(pageSize)}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label="Rows per page"
          className="h-10 shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 focus:border-[#006838] focus:outline-none focus:ring-1 focus:ring-[#006838]"
        >
          <option value="10">Show 10</option>
          <option value="20">Show 20</option>
          <option value="50">Show 50</option>
        </select>
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg px-2 py-2 text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Type to find employees..."
          className="w-full shrink-0 sm:w-64"
        />
      </div>
    </div>
  );
}

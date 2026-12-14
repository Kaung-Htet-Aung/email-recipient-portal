"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { api } from "@/lib/hr-api";
import type { EmployeeListItem, Master, Paged } from "@/lib/hr-types";
import { Breadcrumb, ErrorBox, TableSkeleton } from "@/components/hr/ui";
import { ExportEmployeesButton } from "@/components/hr/export-employees-button";
import { exportEmployeeList } from "@/lib/export-employees";
import { useEmployeesFilter } from "@/components/hr/employees-filter-context";
import { EmployeeToolbar } from "@/components/hr/employees/employee-toolbar";
import { EmployeeTable } from "@/components/hr/employees/employee-table";
import { EmployeeBulkBar } from "@/components/hr/employees/employee-bulk-bar";
import { EmployeePagination } from "@/components/hr/employees/employee-pagination";

const SORTABLE = new Set(["name", "employeeCode"]);
const EMPTY_SELECTION = new Set<string>();

export default function EmployeesPage() {
  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    department,
    setDepartment,
    employeeType,
    setEmployeeType,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    search,
    setSearch,
  } = useEmployeesFilter();
  const [debouncedSearch, setDebouncedSearch] = useState(search.trim());
  const [exportingSelected, setExportingSelected] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const safeSortBy = SORTABLE.has(sortBy) ? sortBy : "name";

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  // Typing a new filter starts back at page 1 (no-op when already there).
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, department, employeeType, sortBy, sortOrder, pageSize, setPage]);

  // Selection is scoped to the current page/filter view. Rather than resetting
  // it in an effect, we key it to the view and treat a stale key as empty.
  const selectionKey = `${page}|${debouncedSearch}|${department}|${employeeType}|${safeSortBy}|${sortOrder}|${pageSize}`;
  const [selection, setSelection] = useState<{ key: string; codes: Set<string> }>({
    key: selectionKey,
    codes: new Set(),
  });
  const selected = selection.key === selectionKey ? selection.codes : EMPTY_SELECTION;

  const mastersQuery = useQuery({
    queryKey: ["masters", "departments"],
    queryFn: () => api.get<Master[]>("/master/departments"),
  });

  const employeeTypesQuery = useQuery({
    queryKey: ["masters", "employee-types"],
    queryFn: () => api.get<Master[]>("/master/employee-types"),
  });

  const params = useMemo(() => {
    const p = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      sortBy: safeSortBy,
      sortOrder,
    });
    if (department) p.set("department", department);
    if (employeeType) p.set("employeeType", employeeType);
    if (debouncedSearch) p.set("search", debouncedSearch);
    return p.toString();
  }, [page, pageSize, department, employeeType, safeSortBy, sortOrder, debouncedSearch]);

  const employeesQuery = useQuery({
    queryKey: ["employees", params],
    queryFn: () => api.get<Paged<EmployeeListItem>>(`/employees?${params}`),
  });

  // Export always pulls every matching row, so page/pageSize are dropped.
  const exportParams = useMemo(() => {
    const p = new URLSearchParams({ all: "true", detail: "true", sortBy: safeSortBy, sortOrder });
    if (department) p.set("department", department);
    if (employeeType) p.set("employeeType", employeeType);
    if (debouncedSearch) p.set("search", debouncedSearch);
    return p.toString();
  }, [department, employeeType, safeSortBy, sortOrder, debouncedSearch]);

  function clearFilters() {
    setDepartment("");
    setEmployeeType("");
    setSearch("");
    setPage(1);
  }

  function handleSort(field: string) {
    if (safeSortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  }

  const rows = employeesQuery.data?.data ?? [];

  function toggleOne(code: string) {
    setSelection((prev) => {
      const next = new Set(prev.key === selectionKey ? prev.codes : EMPTY_SELECTION);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return { key: selectionKey, codes: next };
    });
  }

  function toggleAll() {
    setSelection((prev) => {
      const current = prev.key === selectionKey ? prev.codes : EMPTY_SELECTION;
      const allSelected = rows.length > 0 && rows.every((e) => current.has(e.employeeCode));
      return {
        key: selectionKey,
        codes: allSelected ? new Set() : new Set(rows.map((e) => e.employeeCode)),
      };
    });
  }

  function clearSelection() {
    setSelection({ key: selectionKey, codes: new Set() });
  }

  async function handleExportSelected() {
    if (selected.size === 0) return;
    setExportError(null);
    setExportingSelected(true);
    try {
      const selectedRows = rows.filter((e) => selected.has(e.employeeCode));
      await exportEmployeeList(selectedRows);
    } catch (e) {
      setExportError(e instanceof Error && e.message ? e.message : "Export failed.");
    } finally {
      setExportingSelected(false);
    }
  }

  const total = employeesQuery.data?.meta.total;
  const hasFilters = department !== "" || employeeType !== "" || search !== "";

  return (
    <div className="-m-6 flex min-h-full flex-col gap-4 bg-slate-50 p-6 md:h-[100dvh] md:min-h-0 md:overflow-hidden">
      <div className="shrink-0">
        <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Employees" }]} />
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Employees</h1>
          <p className="mt-1 text-sm text-slate-500">
            {total != null
              ? `${total} employee${total === 1 ? "" : "s"} total`
              : "Manage employee records"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportEmployeesButton
            allParams={`all=true&detail=true&sortBy=${safeSortBy}&sortOrder=${sortOrder}`}
            filteredParams={exportParams}
            filteredCount={total ?? 0}
          />
          <Link
            href="/employees/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#006838] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#00542d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006838]"
          >
            <Plus className="h-4 w-4" />
            Add employee
          </Link>
        </div>
      </div>

      <div className="shrink-0">
        <EmployeeToolbar
          departments={mastersQuery.data ?? []}
          employeeTypes={employeeTypesQuery.data ?? []}
          department={department}
          onDepartmentChange={setDepartment}
          employeeType={employeeType}
          onEmployeeTypeChange={setEmployeeType}
          pageSize={pageSize}
          onPageSizeChange={(v) => {
            setPageSize(v);
            setPage(1);
          }}
          search={search}
          onSearchChange={setSearch}
          hasFilters={hasFilters}
          onClear={clearFilters}
        />
      </div>

      {exportError && (
        <div className="shrink-0">
          <ErrorBox message={exportError} />
        </div>
      )}

      {selected.size > 0 && (
        <div className="shrink-0">
          <EmployeeBulkBar
            selectedCount={selected.size}
            onExport={handleExportSelected}
            onClear={clearSelection}
            exporting={exportingSelected}
          />
        </div>
      )}

      {employeesQuery.isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:min-h-0 md:flex-1 md:overflow-y-auto">
          <TableSkeleton rows={10} cols={6} />
        </div>
      ) : employeesQuery.isError ? (
        <div className="md:min-h-0 md:flex-1 md:overflow-y-auto">
          <ErrorBox message={employeesQuery.error.message} />
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-16 text-center shadow-sm md:min-h-0 md:flex-1 md:justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Users className="h-6 w-6" />
          </div>
          <p className="text-base font-semibold text-slate-800">
            {hasFilters ? "No employees match your filters" : "No employees yet"}
          </p>
          <p className="max-w-sm text-sm text-slate-500">
            {hasFilters
              ? "Try a different search term or clear the filters."
              : "Add the first employee to get started."}
          </p>
          <div className="mt-1">
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:border-slate-300"
              >
                Clear filters
              </button>
            ) : (
              <Link
                href="/employees/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#006838] px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#00542d]"
              >
                <Plus className="h-4 w-4" />
                Add employee
              </Link>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="md:min-h-0 md:flex-1">
            <EmployeeTable
              employees={rows}
              selected={selected}
              onToggleOne={toggleOne}
              onToggleAll={toggleAll}
              sortBy={safeSortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
          </div>
          <div className="shrink-0">
            <EmployeePagination
              page={employeesQuery.data!.meta.page}
              totalPages={employeesQuery.data!.meta.totalPages}
              total={employeesQuery.data!.meta.total}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </>
      )}
    </div>
  );
}

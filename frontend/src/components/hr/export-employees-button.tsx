"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, Loader2 } from "lucide-react";
import { api } from "@/lib/hr-api";
import { exportEmployees } from "@/lib/export-employees";
import type { EmployeeDetail, Paged } from "@/lib/hr-types";

export function ExportEmployeesButton({
  allParams,
  filteredParams,
  filteredCount = 0,
}: {
  /** Query string that returns every employee (all=true plus sort). */
  allParams: string;
  /** Query string for the current filters, also with all=true. */
  filteredParams: string;
  /** How many employees the current filter matches. */
  filteredCount?: number;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function run(scope: "all" | "filtered") {
    if (busy) return;
    setOpen(false);
    setError(null);
    setBusy(true);
    try {
      const params = scope === "all" ? allParams : filteredParams;
      const res = await api.get<Paged<EmployeeDetail>>(`/employees?${params}`);
      if (res.data.length === 0) {
        setError("Nothing to export.");
        return;
      }
      await exportEmployees(res.data, scope);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Export failed.");
    } finally {
      setBusy(false);
    }
  }

  function toggle() {
    if (busy) return;
    setError(null);
    setOpen((o) => !o);
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={busy}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        {busy ? "Fetching…" : "Export"}
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-1.5 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => run("all")}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
          >
            <span className="font-medium text-slate-800">All employees</span>
            <span className="block text-xs text-slate-500">
              Ignores the filters below
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={filteredCount === 0}
            onClick={() => run("filtered")}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
          >
            <span className="font-medium text-slate-800">Current filter</span>
            <span className="block text-xs text-slate-500">
              {filteredCount} employee{filteredCount === 1 ? "" : "s"}
            </span>
          </button>
        </div>
      )}

      {error && (
        <p className="absolute right-0 top-full z-20 mt-1.5 w-60 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
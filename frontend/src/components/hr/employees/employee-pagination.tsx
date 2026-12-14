"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function pageItems(current: number, total: number): (number | "…")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("…");
  for (let i = start; i <= end; i += 1) items.push(i);
  if (end < total - 1) items.push("…");
  items.push(total);
  return items;
}

export function EmployeePagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  const [goTo, setGoTo] = useState("");
  const safeTotalPages = Math.max(1, totalPages);
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  function submitGoTo(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number.parseInt(goTo, 10);
    if (!Number.isNaN(parsed)) {
      onPageChange(Math.min(safeTotalPages, Math.max(1, parsed)));
    }
    setGoTo("");
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Showing <span className="font-medium text-slate-700">{start}</span> to{" "}
        <span className="font-medium text-slate-700">{end}</span> of{" "}
        <span className="font-medium text-slate-700">{total}</span> entries
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1">
          {pageItems(page, safeTotalPages).map((item, index) =>
            item === "…" ? (
              <span key={`gap-${index}`} className="px-1 text-sm text-slate-400">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === page ? "page" : undefined}
                className={`h-8 min-w-8 rounded-lg px-2 text-sm font-semibold transition-colors ${
                  item === page
                    ? "bg-[#006838] text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeTotalPages, page + 1))}
          disabled={page >= safeTotalPages}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <form onSubmit={submitGoTo} className="ml-1 flex items-center gap-1.5">
          <label htmlFor="goto-page" className="text-sm text-slate-500">
            Go to
          </label>
          <input
            id="goto-page"
            type="number"
            min={1}
            max={safeTotalPages}
            value={goTo}
            onChange={(e) => setGoTo(e.target.value)}
            placeholder={String(page)}
            className="h-8 w-14 rounded-lg border border-slate-200 bg-white px-2 text-center text-sm text-slate-700 shadow-sm focus:border-[#006838] focus:outline-none focus:ring-1 focus:ring-[#006838]"
          />
          <button
            type="submit"
            className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300"
          >
            Go
          </button>
        </form>
      </div>
    </div>
  );
}

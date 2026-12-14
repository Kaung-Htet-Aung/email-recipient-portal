"use client";

import { Download, X } from "lucide-react";

export function EmployeeBulkBar({
  selectedCount,
  onExport,
  onClear,
  exporting,
}: {
  selectedCount: number;
  onExport: () => void;
  onClear: () => void;
  exporting: boolean;
}) {
  if (selectedCount === 0) return null;
  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#006838]/20 bg-[#e8f3ed] px-4 py-2.5"
    >
      <p className="text-sm font-medium text-[#00542d]">
        {selectedCount} selected
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onExport}
          disabled={exporting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#006838] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#00542d] disabled:opacity-60"
        >
          <Download className="h-3.5 w-3.5" />
          {exporting ? "Exporting…" : "Export selected"}
        </button>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#006838]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#00542d] transition-colors hover:bg-white/70"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>
    </div>
  );
}

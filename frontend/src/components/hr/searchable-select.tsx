"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type SearchableOption = { value: string; label: string };

const inputClasses =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600";

export function SearchableSelect({
  value,
  options,
  onChange,
  placeholder = "Select...",
  clearLabel,
  variant = "default",
}: {
  value: string;
  options: SearchableOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  clearLabel?: string;
  /** "toolbar" renders a compact control used inside the Employees filter bar. */
  variant?: "default" | "toolbar";
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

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

  function pick(option: SearchableOption) {
    setQuery("");
    setOpen(false);
    if (option.value !== value) onChange(option.value);
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={
          variant === "toolbar"
            ? "flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 focus:border-[#006838] focus:outline-none focus:ring-1 focus:ring-[#006838]"
            : "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-900 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
        }
      >
        <span className="truncate">
          {selected ? selected.label : <span className="text-slate-400">{placeholder}</span>}
        </span>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="m5.75 8 4.25 4.25L14.25 8" />
        </svg>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-slate-200 bg-white shadow-md">
          <div className="border-b border-slate-200 p-2">
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type to filter..."
              className={inputClasses}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (filtered.length > 0) pick(filtered[0]);
                }
              }}
            />
          </div>
          <ul className="max-h-64 overflow-y-auto">
            {clearLabel && !query.trim() && (
              <li>
                <button
                  type="button"
                  onClick={() => pick({ value: "", label: clearLabel })}
                  className={`w-full px-3 py-2 text-left text-sm hover:bg-green-50 ${
                    !value ? "bg-green-50 font-medium text-green-800" : "text-slate-500"
                  }`}
                >
                  {clearLabel}
                </button>
              </li>
            )}
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-slate-400">No matches</li>
            ) : (
              filtered.map((o) => (
                <li key={o.value}>
                  <button
                    type="button"
                    onClick={() => pick(o)}
                    className={`w-full px-3 py-2 text-left text-sm hover:bg-green-50 ${
                      o.value === value
                        ? "bg-green-50 font-medium text-green-800"
                        : "text-slate-700"
                    }`}
                  >
                    {o.label}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
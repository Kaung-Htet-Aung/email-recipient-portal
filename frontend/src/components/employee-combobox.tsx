"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Loader2, Search, UserX } from "lucide-react";

import { cn } from "@/lib/utils";
import type { EmployeeOption } from "@/services/employees";

const MAX_ROWS = 50;

interface EmployeeComboboxProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (employee: EmployeeOption) => void;
  options: EmployeeOption[];
  loading?: boolean;
  error?: string | null;
  disabled?: boolean;
  id?: string;
}

function matches(employee: EmployeeOption, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    employee.employeeCode.toLowerCase().includes(q) ||
    employee.name.toLowerCase().includes(q) ||
    (employee.email?.toLowerCase().includes(q) ?? false) ||
    (employee.department?.name.toLowerCase().includes(q) ?? false)
  );
}

export function EmployeeCombobox({
  value,
  onChange,
  onSelect,
  options,
  loading = false,
  error = null,
  disabled = false,
  id,
}: EmployeeComboboxProps) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listRef = useRef<HTMLUListElement>(null);
  const allowBlurClose = useRef(true);

  const results = useMemo(
    () => options.filter((employee) => matches(employee, value)),
    [options, value],
  );
  const visible = results.slice(0, MAX_ROWS);
  const active =
    activeIndex >= 0 && activeIndex < visible.length ? activeIndex : -1;

  useEffect(() => {
    if (active < 0 || !listRef.current) return;
    const row = listRef.current.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
    row?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function commit(employee: EmployeeOption) {
    if (!employee.email) return;
    allowBlurClose.current = false;
    onSelect(employee);
    setOpen(false);
    setActiveIndex(-1);
    requestAnimationFrame(() => {
      allowBlurClose.current = true;
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((i) => {
        const current = i >= 0 && i < visible.length ? i : -1;
        const next = current + 1;
        return next >= visible.length ? 0 : next;
      });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => {
        const current = i >= 0 && i < visible.length ? i : visible.length;
        const next = current - 1;
        return next < 0 ? visible.length - 1 : next;
      });
    } else if (event.key === "Enter") {
      if (open && active >= 0 && visible[active]) {
        event.preventDefault();
        commit(visible[active]);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  const showList = open && !disabled;
  const showEmpty =
    showList && !loading && !error && options.length > 0 && visible.length === 0;

  return (
    <div className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          role="combobox"
          type="text"
          autoComplete="off"
          aria-expanded={showList}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            active >= 0 ? `${listboxId}-opt-${active}` : undefined
          }
          className="w-full rounded-md border border-slate-300 bg-white py-2 pl-8 pr-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-[#006838] focus:outline-none focus:ring-1 focus:ring-[#006838] disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="Search code, name or email"
          value={value}
          disabled={disabled}
          onChange={(event) => {
            setActiveIndex(-1);
            onChange(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            if (allowBlurClose.current) {
              setOpen(false);
              setActiveIndex(-1);
            }
          }}
          onKeyDown={handleKeyDown}
        />
        {loading && (
          <Loader2 className="absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" />
        )}
      </div>

      {showList && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-md border border-slate-200 bg-white p-1 text-slate-900 shadow-md"
        >
          {loading && (
            <li className="px-2 py-3 text-sm text-slate-500">
              Loading employees.
            </li>
          )}

          {error && !loading && (
            <li className="px-2 py-3 text-sm text-red-600">{error}</li>
          )}

          {showEmpty && (
            <li className="px-2 py-3 text-sm text-slate-500">
              No employees match &quot;{value}&quot;.
            </li>
          )}

          {visible.map((employee, index) => {
            const selectable = Boolean(employee.email);
            return (
              <li
                key={employee.employeeCode}
                id={`${listboxId}-opt-${index}`}
                data-index={index}
                role="option"
                aria-selected={index === active}
                aria-disabled={!selectable}
                onMouseDown={(event) => {
                  event.preventDefault();
                  if (selectable) commit(employee);
                }}
                onMouseEnter={() => selectable && setActiveIndex(index)}
                className={cn(
                  "flex cursor-pointer select-none flex-col gap-0.5 rounded-sm px-2 py-1.5 text-left text-sm",
                  index === active && selectable && "bg-[#e8f3ed]",
                  !selectable && "cursor-not-allowed opacity-60",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-medium">{employee.name}</span>
                  <span className="shrink-0 font-mono text-xs text-slate-400">
                    {employee.employeeCode}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="truncate">
                    {employee.email ?? "No email address"}
                  </span>
                  {employee.department && (
                    <span className="shrink-0 truncate">
                      {employee.department.name}
                    </span>
                  )}
                </span>
                {!selectable && (
                  <span className="flex items-center gap-1 text-xs text-red-600">
                    <UserX className="h-3 w-3" />
                    This employee has no email address and cannot be selected.
                  </span>
                )}
              </li>
            );
          })}

          {results.length > MAX_ROWS && (
            <li className="border-t px-2 py-1.5 text-xs text-slate-500">
              Showing {MAX_ROWS} of {results.length} matches - keep typing to
              narrow it down.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

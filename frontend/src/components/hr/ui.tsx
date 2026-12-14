import Link from "next/link";
import { useEffect } from "react";

const inputClasses =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClasses} ${props.className ?? ""}`} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputClasses} ${props.className ?? ""}`} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputClasses} ${props.className ?? ""}`} />;
}

export function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1 block text-xs font-medium tracking-wide text-slate-500">
      {children}
    </label>
  );
}

type ButtonVariant = "primary" | "secondary" | "danger";

const buttonClasses: Record<ButtonVariant, string> = {
  primary:
    "rounded-md bg-green-800 px-3 py-2 text-sm font-medium text-white hover:bg-green-900 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600",
  secondary:
    "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600",
  danger:
    "rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600",
};

export function Button({
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button {...props} className={`${buttonClasses[variant]} ${props.className ?? ""}`} />;
}

export function Card({
  title,
  children,
  actions,
}: {
  title?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {(title || actions) && (
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          {title && <h2 className="text-sm font-semibold text-slate-800">{title}</h2>}
          {actions}
        </div>
      )}
      <div className="px-4 py-4">{children}</div>
    </div>
  );
}

export function Badge({ value }: { value: string }) {
  const color =
    value === "ACTIVE"
      ? "bg-emerald-100 text-emerald-700"
      : value === "INACTIVE"
        ? "bg-slate-100 text-slate-600"
        : "bg-red-100 text-red-700";
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${color}`}>
      {value}
    </span>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      {message}
    </div>
  );
}

/* ---------- Icons (inline SVG, no extra deps) ---------- */

function IconBase({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className ?? "h-4 w-4"}
    >
      {children}
    </svg>
  );
}

export function SearchIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className}>
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.5 13.5 3.5 3.5" />
    </IconBase>
  );
}

export function PlusIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className}>
      <path d="M10 4.5v11M4.5 10h11" />
    </IconBase>
  );
}

export function XIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className}>
      <path d="m6 6 8 8M14 6l-8 8" />
    </IconBase>
  );
}

export function PencilIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className}>
      <path d="M13.5 3.5 16.5 6.5 7 16l-4 1 1-4L13.5 3.5Z" />
    </IconBase>
  );
}

export function InboxIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className ?? "h-10 w-10"}>
      <path d="M3 7.5 4.8 4h10.4L17 7.5M3 7.5h14M3 7.5v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 17 14.5v-7M7.5 11h5" />
    </IconBase>
  );
}

export function DownloadIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className}>
      <path d="M10 3.5v8.5m0 0L6.75 8.75M10 12l3.25-3.25M4 14v1.5A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5V14" />
    </IconBase>
  );
}

export function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className}>
      <path d="m5.75 8 4.25 4.25L14.25 8" />
    </IconBase>
  );
}

/* ---------- Page header ---------- */

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ---------- Modal dialog ---------- */

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-xl bg-white shadow-xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <XIcon />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Loading skeletons ---------- */

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-md bg-slate-200/80 ${className ?? "h-4 w-full"}`} />
  );
}

export function TableSkeleton({ rows = 8, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-2 py-1" aria-label="Loading">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-3">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={c === 0 ? "h-9 flex-[2]" : "h-9 flex-1"} />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- Search input ---------- */

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className ?? ""}`}>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        <SearchIcon />
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "Search…"}
        className={`${inputClasses} pl-9 pr-9`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <XIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/* ---------- Empty state ---------- */

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <span className="text-slate-300">
        <InboxIcon />
      </span>
      <p className="text-sm font-medium text-slate-700">{title}</p>
      {description && <p className="max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/* ---------- Filter chip ---------- */

export function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 ${
        active
          ? "border-green-800 bg-green-800 text-white"
          : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-800"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------- Status toggle switch ---------- */

export function StatusToggle({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (next: "ACTIVE" | "INACTIVE") => void;
  disabled?: boolean;
}) {
  const active = value === "ACTIVE";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={active ? "Deactivate" : "Activate"}
      disabled={disabled}
      onClick={() => onChange(active ? "INACTIVE" : "ACTIVE")}
      title={active ? "Active — click to deactivate" : "Inactive — click to activate"}
      className={`relative inline-flex shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
        active ? "bg-emerald-500" : "bg-slate-300"
      }`}
      style={{ height: 22, width: 40 }}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          active ? "translate-x-[22px]" : "translate-x-[3px]"
        }`}
      />
    </button>
  );
}

/* ---------- Minimal data table ---------- */

export function TableWrap({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}

export function Th({
  children,
  right,
  className,
}: {
  children: React.ReactNode;
  right?: boolean;
  className?: string;
}) {
  return (
    <th
      className={`whitespace-nowrap px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 ${
        right ? "text-right" : "text-left"
      } ${className ?? ""}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  right,
  className,
}: {
  children: React.ReactNode;
  right?: boolean;
  className?: string;
}) {
  return (
    <td className={`${right ? "text-right" : "text-left"} px-4 py-3 ${className ?? ""}`}>
      {children}
    </td>
  );
}

/* ---------- Status pill (dot + label) ---------- */

const STATUS_DOT: Record<string, string> = {
  ACTIVE: "bg-emerald-500",
  INACTIVE: "bg-slate-300",
  TERMINATED: "bg-red-500",
};

export function StatusPill({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-slate-600">
      <span className={`h-2 w-2 rounded-full ${STATUS_DOT[value] ?? "bg-slate-300"}`} />
      {value.charAt(0) + value.slice(1).toLowerCase()}
    </span>
  );
}

/* ---------- Avatar (initials, hue hashed from name) ---------- */

const AVATAR_HUES = [
  "bg-lime-100 text-lime-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
  "bg-teal-100 text-teal-700",
];

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  const color = AVATAR_HUES[hash % AVATAR_HUES.length];
  const dims = size === "lg" ? "h-14 w-14 text-xl" : "h-8 w-8 text-xs";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex ${dims} shrink-0 items-center justify-center rounded-full font-semibold ${color}`}
    >
      {initials || "?"}
    </span>
  );
}

export function EyeIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className}>
      <path d="M2.5 10S5.5 5.5 10 5.5 17.5 10 17.5 10 14.5 14.5 10 14.5 2.5 10 2.5 10Z" />
      <circle cx="10" cy="10" r="2.3" />
    </IconBase>
  );
}

export function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <IconBase className={className ?? "h-3.5 w-3.5"}>
      <path d="m8 5 5 5-5 5" />
    </IconBase>
  );
}

/* ---------- Colourful row action buttons ---------- */
const rowActionBase =
  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold shadow-sm transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2";

export function ViewButton({
  href,
  onClick,
  children,
}: {
  href?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}) {
  const cls = `${rowActionBase} bg-green-600 text-white hover:bg-blue-700 focus-visible:outline-blue-600`;
  const content = (
    <>
      <EyeIcon className="h-3.5 w-3.5" />
      {children ?? "View"}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {content}
    </button>
  );
}

export function EditButton({
  href,
  onClick,
  title,
}: {
  href?: string;
  onClick?: () => void;
  title?: string;
}) {
  const cls = `${rowActionBase} bg-amber-500 text-amber-950 hover:bg-amber-400 focus-visible:outline-amber-500`;
  const content = (
    <>
      <PencilIcon className="h-3.5 w-3.5" />
      Edit
    </>
  );
  if (href) {
    return (
      <Link href={href} title={title ?? "Edit"} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} title={title ?? "Edit"} className={cls}>
      {content}
    </button>
  );
}

/* ---------- Breadcrumb ---------- */

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <span key={`${item.label}-${i}`} className="flex items-center gap-1">
            {i > 0 && (
              <span className="text-slate-300">
                <ChevronRightIcon />
              </span>
            )}
            {item.href && !last ? (
              <Link
                href={item.href}
                className="font-medium text-slate-500 hover:text-slate-800"
              >
                {item.label}
              </Link>
            ) : (
              <span className={last ? "font-medium text-slate-800" : "text-slate-500"}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

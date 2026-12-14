import type { Cell } from "write-excel-file/browser";
import type { EmployeeDetail, EmployeeListItem } from "@/lib/hr-types";

export type ExportScope = "all" | "filtered" | "selected";

const HEADER_BACKGROUND = "#006838";
const HEADER_TEXT_COLOR = "#ffffff";
const MAX_COLUMN_WIDTH = 40;

type ColumnDef<T> = {
  label: string;
  get: (row: T) => string | Date | null;
  /** Excel text format, so codes like "007" aren't coerced to numbers. */
  textFormat?: boolean;
};

const DETAIL_COLUMNS: ColumnDef<EmployeeDetail>[] = [
  { label: "Employee ID", get: (r) => r.employeeCode, textFormat: true },
  { label: "Full Name", get: (r) => r.name },
  { label: "Email", get: (r) => r.email ?? "" },
  { label: "Phone", get: (r) => r.phone ?? "" },
  { label: "Address", get: (r) => r.address ?? "" },
  { label: "Date of Birth", get: (r) => excelDate(r.dateOfBirth) },
  { label: "Department", get: (r) => r.department?.name ?? "" },
  { label: "Position", get: (r) => r.position?.name ?? "" },
  { label: "Job Grade", get: (r) => r.jobGrade?.name ?? "" },
  { label: "Gender", get: (r) => r.gender?.name ?? "" },
  { label: "Employee Type", get: (r) => r.employeeType?.name ?? "" },
  { label: "Employee Category", get: (r) => r.employeeCategory?.name ?? "" },
  { label: "Area", get: (r) => r.area?.name ?? "" },
  { label: "Office Location", get: (r) => r.officeLocation?.name ?? "" },
  {
    label: "Section Head",
    get: (r) => (r.sectionHead ? `${r.sectionHead.name} (${r.sectionHead.employeeCode})` : ""),
  },
  { label: "Start Working Date", get: (r) => excelDate(r.startWorkingDate) },
  { label: "End Working Date", get: (r) => excelDate(r.endWorkingDate) },
];

// The list endpoint omits detail-only fields (phone, dates, area, createdAt),
// so the "selected rows" export uses the fields the table already has.
const LIST_COLUMNS: ColumnDef<EmployeeListItem>[] = [
  { label: "Employee ID", get: (r) => r.employeeCode, textFormat: true },
  { label: "Full Name", get: (r) => r.name },
  { label: "Email", get: (r) => r.email ?? "" },
  { label: "Department", get: (r) => r.department?.name ?? "" },
  { label: "Position", get: (r) => r.position?.name ?? "" },
  { label: "Job Grade", get: (r) => r.jobGrade?.name ?? "" },
  { label: "Gender", get: (r) => r.gender?.name ?? "" },
  { label: "Employee Type", get: (r) => r.employeeType?.name ?? "" },
  { label: "Employee Category", get: (r) => r.employeeCategory?.name ?? "" },
  { label: "Office Location", get: (r) => r.officeLocation?.name ?? "" },
  {
    label: "Section Head",
    get: (r) => (r.sectionHead ? `${r.sectionHead.name} (${r.sectionHead.employeeCode})` : ""),
  },
];

/**
 * Builds a date from local components so the day never shifts backwards a day
 * (the API returns "YYYY-MM-DD"; Date.parse would treat it as UTC).
 */
function excelDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function headerCell(value: string) {
  return {
    value,
    backgroundColor: HEADER_BACKGROUND,
    textColor: HEADER_TEXT_COLOR,
    fontWeight: "bold" as const,
    align: "left" as const,
  };
}

function widthOf(value: string | Date | null): number {
  if (value === null) return 0;
  if (value instanceof Date) return 10;
  return value.length;
}

function computeWidths<T>(rows: T[], columns: ColumnDef<T>[]): number[] {
  return columns.map((col) => {
    let longest = col.label.length;
    for (const row of rows) {
      const len = widthOf(col.get(row));
      if (len > longest) longest = len;
    }
    return Math.min(MAX_COLUMN_WIDTH, Math.max(col.label.length + 2, longest + 2));
  });
}

async function writeWorkbook<T>(
  rows: T[],
  columns: ColumnDef<T>[],
  scope: ExportScope,
  sheet: string,
): Promise<void> {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const widths = computeWidths(rows, columns);

  const excelColumns = columns.map((col, index) => ({
    header: headerCell(col.label),
    cell: (row: T): Cell => {
      const value = col.get(row);
      if (value === null || value === "") return { value: "" };
      if (value instanceof Date) return { value };
      return { value, ...(col.textFormat ? { format: "@" } : {}) };
    },
    width: widths[index],
  }));

  const stamp = new Date().toISOString().slice(0, 10);
  const suffix = scope === "all" ? "" : `-${scope}`;

  await writeExcelFile(
    rows,
    { sheet, columns: excelColumns, stickyRowsCount: 1, dateFormat: "yyyy-mm-dd" },
    { fontSize: 11 },
  ).toFile(`employees${suffix}-${stamp}.xlsx`);
}

/**
 * Writes the given detail rows (all / current filter) to an .xlsx file.
 * Loaded dynamically so the spreadsheet code never enters the server bundle.
 */
export async function exportEmployees(
  rows: EmployeeDetail[],
  scope: Exclude<ExportScope, "selected">,
): Promise<void> {
  await writeWorkbook(rows, DETAIL_COLUMNS, scope, "Employees");
}

/** Writes the currently selected list rows (current page) to an .xlsx file. */
export async function exportEmployeeList(rows: EmployeeListItem[]): Promise<void> {
  await writeWorkbook(rows, LIST_COLUMNS, "selected", "Employees");
}

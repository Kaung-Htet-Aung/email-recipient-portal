"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/hr-api";
import type {
  EmployeeDetail,
  EmployeeListItem,
  EmployeeUpdatePayload,
  Master,
  Paged,
} from "@/lib/hr-types";
import { Button, Card, ErrorBox, Input, Label, Select, TableSkeleton } from "@/components/hr/ui";
import { SearchableSelect } from "@/components/hr/searchable-select";

const MASTER_KEYS = [
  "departments",
  "positions",
  "job-grades",
  "employee-types",
  "employee-categories",
  "areas",
  "office-locations",
  "genders",
] as const;

type MasterKey = (typeof MASTER_KEYS)[number];

export function EmployeeForm({
  mode,
  initial,
  submitting,
  error,
  onSubmit,
}: {
  mode: "create" | "edit";
  initial?: EmployeeDetail;
  submitting: boolean;
  error: string | null;
  onSubmit: (payload: EmployeeUpdatePayload) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const base: Record<string, string> = {
      employeeCode: initial?.employeeCode ?? "",
      name: initial?.name ?? "",
      email: initial?.email ?? "",
      phone: initial?.phone ?? "",
      address: initial?.address ?? "",
      dateOfBirth: initial?.dateOfBirth?.slice(0, 10) ?? "",
      startWorkingDate: initial?.startWorkingDate?.slice(0, 10) ?? "",
      endWorkingDate: initial?.endWorkingDate?.slice(0, 10) ?? "",
      department: initial?.department.code ?? "",
      position: initial?.position?.code ?? "",
      jobGrade: initial?.jobGrade?.code ?? "",
      gender: initial?.gender?.code ?? "",
      employeeType: initial?.employeeType?.code ?? "",
      employeeCategory: initial?.employeeCategory?.code ?? "",
      area: initial?.area?.code ?? "",
      officeLocation: initial?.officeLocation?.code ?? "",
      sectionHead: initial?.sectionHead?.employeeCode ?? "",
    };
    return base;
  });

  const masterQueries = useQuery({
    queryKey: ["masters", "form-options"],
    queryFn: async () => {
      const [departments, positions, jobGrades, employeeTypes, employeeCategories, areas, officeLocations, genders] =
        await Promise.all(
          MASTER_KEYS.map((key) => api.get<Master[]>(`/master/${key}`)),
        );
      return { departments, positions, jobGrades, employeeTypes, employeeCategories, areas, officeLocations, genders };
    },
    staleTime: 60_000,
  });

  const sectionHeadCandidatesQuery = useQuery({
    queryKey: ["employees", "all-active"],
    queryFn: () => api.get<Paged<EmployeeListItem>>("/employees?all=true&activeOnly=true"),
    staleTime: 60_000,
  });

  function set(field: string, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = mode === "edit";

    function opt(field: string) {
      const raw = values[field] ?? "";
      if (raw) {
        return { [field]: raw };
      }
      return isEdit ? { [field]: null } : {};
    }

    const payload: EmployeeUpdatePayload & { employeeCode?: string } = {
      name: values.name,
      department: values.department,
      ...opt("email"),
      ...opt("phone"),
      ...opt("address"),
      ...opt("dateOfBirth"),
      ...opt("startWorkingDate"),
      ...opt("endWorkingDate"),
      ...opt("position"),
      ...opt("jobGrade"),
      ...opt("gender"),
      ...opt("employeeType"),
      ...opt("employeeCategory"),
      ...opt("area"),
      ...opt("officeLocation"),
      ...opt("sectionHead"),
    };
    if (isEdit) {
      // Unchanged-but-inactive assignments are omitted so the backend keeps
      // them untouched instead of rejecting the whole save.
      const initialCodes: Record<string, string> = {
        department: initial?.department.code ?? "",
        position: initial?.position?.code ?? "",
        jobGrade: initial?.jobGrade?.code ?? "",
        gender: initial?.gender?.code ?? "",
        employeeType: initial?.employeeType?.code ?? "",
        employeeCategory: initial?.employeeCategory?.code ?? "",
        officeLocation: initial?.officeLocation?.code ?? "",
      };
      const inactiveCodes = new Set(
        [
          m.departments,
          m.positions,
          m.jobGrades,
          m.genders,
          m.employeeTypes,
          m.employeeCategories,
          m.officeLocations,
        ]
          .flat()
          .filter((d) => d.status !== "ACTIVE")
          .map((d) => d.code),
      );
      for (const f of Object.keys(initialCodes)) {
        if ((values[f] ?? "") === initialCodes[f] && inactiveCodes.has(values[f] ?? "")) {
          delete (payload as Record<string, unknown>)[f];
        }
      }
    }
    if (!isEdit) {
      payload.employeeCode = values.employeeCode;
    }
    onSubmit(payload);
  }

  if (masterQueries.isLoading || sectionHeadCandidatesQuery.isLoading) {
    return (
      <Card>
        <TableSkeleton rows={12} cols={2} />
      </Card>
    );
  }
  if (masterQueries.isError) {
    return <ErrorBox message={masterQueries.error.message} />;
  }
  if (sectionHeadCandidatesQuery.isError) {
    return <ErrorBox message={sectionHeadCandidatesQuery.error.message} />;
  }

  const m = masterQueries.data!;

  const sectionHeadOptions = (sectionHeadCandidatesQuery.data?.data ?? [])
    .filter((e) => mode !== "edit" || e.employeeCode !== initial?.employeeCode)
    .map((e) => ({ value: e.employeeCode, label: `${e.employeeCode} - ${e.name}` }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card title="Identity">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label>Employee ID *</Label>
            <Input
              value={values.employeeCode}
              onChange={(e) => set("employeeCode", e.target.value)}
              disabled={isEdit(mode)}
              required
              placeholder="EMP000001"
            />
          </div>
          <div>
            <Label>Full name *</Label>
            <Input
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              required
              autoFocus={mode === "create"}
            />
          </div>
          <div>
            <Label>Gender</Label>
            <Select value={values.gender} onChange={(e) => set("gender", e.target.value)}>
              <option value="">Select...</option>
              {activeOptions(m.genders, values.gender).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Date of birth</Label>
            <Input type="date" value={values.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} />
          </div>
        </div>
      </Card>

      <Card title="Contact">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={values.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <Label>Address</Label>
            <Input value={values.address} onChange={(e) => set("address", e.target.value)} />
          </div>
        </div>
      </Card>

      <Card title="Assignment">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label>Department *</Label>
            <SearchableSelect
              value={values.department}
              options={activeOptions(m.departments, values.department)}
              onChange={(v) => set("department", v)}
              placeholder="Select..."
            />
          </div>
        <div>
          <Label>Position</Label>
          <SearchableSelect
            value={values.position}
            options={activeOptions(m.positions, values.position)}
            onChange={(v) => set("position", v)}
            placeholder="Select..."
          />
        </div>
          <div>
            <Label>Job grade</Label>
            <Select value={values.jobGrade} onChange={(e) => set("jobGrade", e.target.value)}>
              <option value="">Select...</option>
              {activeOptions(m.jobGrades, values.jobGrade).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Employee type</Label>
            <Select value={values.employeeType} onChange={(e) => set("employeeType", e.target.value)}>
              <option value="">Select...</option>
              {activeOptions(m.employeeTypes, values.employeeType).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Employee category</Label>
            <Select value={values.employeeCategory} onChange={(e) => set("employeeCategory", e.target.value)}>
              <option value="">Select...</option>
              {activeOptions(m.employeeCategories, values.employeeCategory).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Area</Label>
            <Select
              value={values.area}
              onChange={(e) => {
                // The office must belong to the area, so switching areas
                // resets the office selection.
                set("area", e.target.value);
                set("officeLocation", "");
              }}
            >
              <option value="">Select...</option>
              {activeOptions(m.areas, values.area).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Office location</Label>
            <Select
              value={values.officeLocation}
              onChange={(e) => set("officeLocation", e.target.value)}
              disabled={!values.area}
            >
              <option value="">{values.area ? "Select..." : "Select area first"}</option>
              {activeOptions(
                m.officeLocations.filter((o) => o.area === values.area),
                values.officeLocation,
              ).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Section head (employee code)</Label>
            <SearchableSelect
              value={values.sectionHead}
              options={sectionHeadOptions}
              onChange={(v) => set("sectionHead", v)}
              placeholder="Select section head..."
            />
          </div>
        </div>
      </Card>

      <Card title="Employment dates">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label>Start working date</Label>
            <Input type="date" value={values.startWorkingDate} onChange={(e) => set("startWorkingDate", e.target.value)} />
          </div>
          <div>
            <Label>End working date</Label>
            <Input type="date" value={values.endWorkingDate} onChange={(e) => set("endWorkingDate", e.target.value)} />
          </div>
        </div>
      </Card>

      {error && <ErrorBox message={error} />}
      <div className="sticky bottom-0 -mx-1 border-t border-slate-200 bg-white/95 px-1 py-3 backdrop-blur">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : mode === "create" ? "Create employee" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

function isEdit(mode: "create" | "edit"): boolean {
  return mode === "edit";
}

// Assignment dropdowns offer ACTIVE masters only. In edit mode the employee's
// current value stays visible (marked inactive) so the record never looks blank.
function activeOptions(
  list: Master[],
  currentCode: string,
): { value: string; label: string }[] {
  return list
    .filter((d) => d.status === "ACTIVE" || d.code === currentCode)
    .map((d) => ({
      value: d.code,
      label: d.code === currentCode && d.status !== "ACTIVE" ? `${d.name} (inactive)` : d.name,
    }));
}
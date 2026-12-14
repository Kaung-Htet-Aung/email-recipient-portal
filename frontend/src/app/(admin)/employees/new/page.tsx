"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/hr-api";
import { EmployeeForm } from "@/components/hr/employee-form";
import { Breadcrumb, PageHeader } from "@/components/hr/ui";
import type { EmployeeUpdatePayload } from "@/lib/hr-types";

export default function NewEmployeePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(payload: EmployeeUpdatePayload) {
    setError(null);
    setSubmitting(true);
    try {
      const created = await api.post<{ employeeCode: string }>("/employees", payload);
      await queryClient.invalidateQueries({ queryKey: ["employees"] });
      router.push(`/employees/${created.employeeCode}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Create failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <Breadcrumb items={[{ label: "Employees", href: "/employees" }, { label: "New employee" }]} />
      <PageHeader
        title="New employee"
        subtitle="Create a new employee record"
      />
      <EmployeeForm mode="create" submitting={submitting} error={error} onSubmit={handleSubmit} />
    </div>
  );
}
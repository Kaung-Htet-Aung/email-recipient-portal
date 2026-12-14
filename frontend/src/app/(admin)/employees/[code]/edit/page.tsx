"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/hr-api";
import type { EmployeeDetail, EmployeeUpdatePayload } from "@/lib/hr-types";
import { EmployeeForm } from "@/components/hr/employee-form";
import { Card, Breadcrumb, ErrorBox, PageHeader, TableSkeleton } from "@/components/hr/ui";

export default function EditEmployeePage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detailQuery = useQuery({
    queryKey: ["employee", code],
    queryFn: () => api.get<EmployeeDetail>(`/employees/${code}`),
  });

  async function handleSubmit(payload: EmployeeUpdatePayload) {
    setError(null);
    setSubmitting(true);
    try {
      await api.patch(`/employees/${code}`, payload);
      await queryClient.invalidateQueries({ queryKey: ["employee", code] });
      await queryClient.invalidateQueries({ queryKey: ["employees"] });
      router.push(`/employees/${code}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Update failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <Breadcrumb
        items={[
          { label: "Employees", href: "/employees" },
          { label: String(code), href: `/employees/${code}` },
          { label: "Edit" },
        ]}
      />
      <PageHeader
        title={`Edit ${code}`}
        subtitle="Update the employee record"
      />
      {detailQuery.isLoading ? (
        <Card>
          <TableSkeleton rows={12} cols={2} />
        </Card>
      ) : detailQuery.isError ? (
        <ErrorBox message={(detailQuery.error as ApiError).message ?? "Not found"} />
      ) : (
        <EmployeeForm
          mode="edit"
          initial={detailQuery.data!}
          submitting={submitting}
          error={error}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
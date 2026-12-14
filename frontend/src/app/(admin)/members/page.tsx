"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Search } from "lucide-react";
import { recipientsService } from "@/services/recipients";
import { departmentsService } from "@/services/departments";
import { employeesService, type EmployeeOption } from "@/services/employees";
import { EmployeeCombobox } from "@/components/employee-combobox";
import type { EmailRecipient } from "@/types";
import { EmployeePagination } from "@/components/hr/employees/employee-pagination";
import {
  Breadcrumb,
  Button,
  EditButton,
  EmptyState,
  ErrorBox,
  Input,
  Label,
  Modal,
  PageHeader,
  Select,
  StatusPill,
  StatusToggle,
  TableSkeleton,
  Td,
  Th,
} from "@/components/hr/ui";

const PAGE_SIZE = 10;
type FormState = { employeeCode: string; name: string; email: string; departmentId: string };
const EMPTY: FormState = { employeeCode: "", name: "", email: "", departmentId: "" };

export default function MembersPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EmailRecipient | null>(null);
  const [deleting, setDeleting] = useState<EmailRecipient | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<FormState>(EMPTY);

  const { data: departments } = useQuery({ queryKey: ["departments"], queryFn: departmentsService.list });
  const employeesQuery = useQuery({
    queryKey: ["employees"],
    queryFn: employeesService.list,
    enabled: dialogOpen && !editing,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["recipients", search, departmentFilter, statusFilter, page],
    queryFn: () => recipientsService.list({ search, departmentId: departmentFilter, status: statusFilter, page, limit: PAGE_SIZE }),
  });

  const createMutation = useMutation({
    mutationFn: recipientsService.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["recipients"] }); setDialogOpen(false); },
    onError: (e: Error) => setError(e.message),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<FormState> }) => recipientsService.update(id, payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["recipients"] }); setDialogOpen(false); },
    onError: (e: Error) => setError(e.message),
  });
  const toggleMutation = useMutation({
    mutationFn: recipientsService.toggleStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["recipients"] }),
    onError: (e: Error) => window.alert(e.message),
  });
  const deleteMutation = useMutation({
    mutationFn: recipientsService.remove,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["recipients"] }); setDeleting(null); },
    onError: (e: Error) => window.alert(e.message),
  });

  function openCreate() { setEditing(null); setError(null); setForm(EMPTY); setDialogOpen(true); }
  function openEdit(r: EmailRecipient) {
    setEditing(r); setError(null);
    setForm({ employeeCode: r.employeeCode, name: r.name, email: r.email, departmentId: r.departmentId ?? "" });
    setDialogOpen(true);
  }
  function handleEmployeeSelect(employee: EmployeeOption) {
    setForm((f) => ({ ...f, employeeCode: employee.employeeCode, name: employee.name, email: employee.email ?? "" }));
  }
  function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (!form.employeeCode.trim() || !form.name.trim()) { setError("Employee and name are required."); return; }
    const payload = { employeeCode: form.employeeCode.trim(), name: form.name.trim(), departmentId: form.departmentId || undefined };
    if (editing) updateMutation.mutate({ id: editing.id, payload });
    else createMutation.mutate(payload);
  }

  const rows = data?.recipients ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const busy = createMutation.isPending || updateMutation.isPending;
  const hasFilters = !!(search || departmentFilter || statusFilter);

  return (
    <div className="-m-6 flex min-h-full flex-col gap-4 bg-slate-50 p-6 md:h-[100dvh] md:min-h-0 md:overflow-hidden">
      <div className="shrink-0">
        <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Members" }]} />
      </div>
      <div className="shrink-0">
        <PageHeader
          title="Members"
          subtitle="People who receive application emails, centrally configured"
          actions={<Button onClick={openCreate}><Plus className="mr-1.5 h-4 w-4" />New recipient</Button>}
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm md:flex md:min-h-0 md:flex-1 md:flex-col md:overflow-hidden">
        <div className="shrink-0 border-b border-slate-200 px-4 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <form className="flex w-full max-w-sm items-center gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(searchInput.trim()); }}>
              <div className="flex-1">
                <Input placeholder="Search name, email, employee code" value={searchInput}
                  onChange={(e) => { setSearchInput(e.target.value); if (e.target.value === "") { setSearch(""); setPage(1); } }} />
              </div>
              <Button type="submit" variant="secondary" aria-label="Search"><Search className="h-4 w-4" /></Button>
            </form>
            <div className="w-full sm:w-52">
              <Select value={departmentFilter} onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }}>
                <option value="">All departments</option>
                {departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </div>
            <div className="w-full sm:w-40">
              <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
                <option value="">All statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </Select>
            </div>
            {hasFilters && <span className="text-xs text-slate-500">{total} found</span>}
          </div>
        </div>

        {isError ? <div className="px-4 py-4"><ErrorBox message="Failed to load recipients. Please try again." /></div> : isLoading ? <div className="px-4 py-4 md:min-h-0 md:flex-1 md:overflow-y-auto"><TableSkeleton rows={6} cols={6} /></div> : rows.length === 0 ? (
          <div className="px-4 py-4 md:min-h-0 md:flex-1 md:overflow-y-auto">
            <EmptyState
              title={hasFilters ? "No matches found" : "No recipients yet"}
              description={hasFilters ? "Try different filters or clear the search." : "Add the first recipient to get started."}
              action={!hasFilters ? <Button onClick={openCreate}><Plus className="mr-1.5 h-4 w-4" />New recipient</Button> : undefined}
            />
          </div>
        ) : (
          <>
            <div className="md:min-h-0 md:flex-1 md:overflow-y-auto md:overflow-x-auto md:overscroll-contain">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <Th className="sticky top-0 z-10 bg-slate-50">Employee</Th>
                    <Th className="sticky top-0 z-10 bg-slate-50">Name</Th>
                    <Th className="sticky top-0 z-10 bg-slate-50">Email</Th>
                    <Th className="sticky top-0 z-10 bg-slate-50">Department</Th>
                    <Th className="sticky top-0 z-10 bg-slate-50">Status</Th>
                    <Th right className="sticky top-0 z-10 bg-slate-50">Actions</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                      <Td className="font-mono text-xs font-semibold text-slate-700">{r.employeeCode}</Td>
                      <Td className="font-medium text-slate-900">{r.name}</Td>
                      <Td className="text-slate-600">{r.email}</Td>
                      <Td className="text-slate-500">{r.department?.name ?? "-"}</Td>
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <StatusPill value={r.status} />
                          <StatusToggle value={r.status} disabled={toggleMutation.isPending} onChange={() => toggleMutation.mutate(r.id)} />
                        </div>
                      </Td>
                      <Td right>
                        <div className="flex justify-end gap-2">
                          <EditButton title={`Edit ${r.name}`} onClick={() => openEdit(r)} />
                          <button type="button" title="Delete" aria-label={`Delete ${r.name}`} onClick={() => setDeleting(r)}
                            className="inline-flex items-center rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 shadow-sm transition-colors hover:bg-red-50">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="shrink-0 border-t border-slate-100 px-4 py-4">
              <EmployeePagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {dialogOpen && (
        <Modal title={editing ? "Edit recipient" : "New recipient"} onClose={() => setDialogOpen(false)}>
          <form onSubmit={onSubmit} className="space-y-4">
            {error && <ErrorBox message={error} />}
            <div>
              <Label>{editing ? "Employee code" : "Employee"}</Label>
              {editing ? (
                <Input value={form.employeeCode} disabled />
              ) : (
                <>
                  <EmployeeCombobox
                    id="employeeCode"
                    value={form.employeeCode}
                    onChange={(value) => setForm((f) => ({ ...f, employeeCode: value }))}
                    onSelect={handleEmployeeSelect}
                    options={employeesQuery.data ?? []}
                    loading={employeesQuery.isLoading}
                    error={employeesQuery.isError ? (employeesQuery.error instanceof Error ? employeesQuery.error.message : "Could not load employees.") : null}
                  />
                  <p className="mt-1 text-xs text-slate-500">Pick an employee to fill code, name and email, or type an employee code by hand.</p>
                </>
              )}
            </div>
            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="John Doe" required />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} readOnly disabled placeholder="Filled from employee" />
              <p className="mt-1 text-xs text-slate-500">Email comes from Employee Master and cannot be edited here.</p>
            </div>
            <div>
              <Label>Department</Label>
              <Select value={form.departmentId} onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value }))}>
                <option value="">No department</option>
                {departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Create"}</Button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete recipient?" onClose={() => setDeleting(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600"><span className="font-medium text-slate-900">{deleting.name}</span> will be removed permanently. They will also be removed from all approver lists. This cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button>
              <Button type="button" variant="danger" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleting.id)}>
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

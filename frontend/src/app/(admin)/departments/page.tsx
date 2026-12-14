"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { departmentsService } from "@/services/departments";
import type { Department } from "@/types";
import {
  Breadcrumb,
  Button,
  Card,
  EditButton,
  EmptyState,
  ErrorBox,
  Input,
  Label,
  Modal,
  PageHeader,
  SearchInput,
  StatusPill,
  StatusToggle,
  TableSkeleton,
  TableWrap,
  Td,
  Textarea,
  Th,
} from "@/components/hr/ui";

type FormState = { code: string; name: string; description: string };
const EMPTY: FormState = { code: "", name: "", description: "" };

export default function DepartmentsPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Department | null>(null);
  const [search, setSearch] = useState("");

  const { data: departments, isLoading, isError, error: loadError } = useQuery({
    queryKey: ["departments"],
    queryFn: departmentsService.list,
  });

  const createMutation = useMutation({
    mutationFn: departmentsService.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["departments"] }); setDialogOpen(false); },
    onError: (e: Error) => setError(e.message),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<FormState> }) => departmentsService.update(id, payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["departments"] }); setDialogOpen(false); },
    onError: (e: Error) => setError(e.message),
  });
  const toggleMutation = useMutation({
    mutationFn: departmentsService.toggleStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["departments"] }),
    onError: (e: Error) => window.alert(e.message),
  });
  const deleteMutation = useMutation({
    mutationFn: departmentsService.remove,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["departments"] }); setDeleting(null); },
    onError: (e: Error) => { window.alert(e.message); },
  });

  function openCreate() { setEditing(null); setError(null); setForm(EMPTY); setDialogOpen(true); }
  function openEdit(dept: Department) {
    setEditing(dept); setError(null);
    setForm({ code: dept.code, name: dept.name, description: dept.description ?? "" });
    setDialogOpen(true);
  }
  function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    const payload = { code: form.code.trim(), name: form.name.trim(), description: form.description.trim() || undefined };
    if (!payload.code || !payload.name) { setError("Code and name are required."); return; }
    if (editing) updateMutation.mutate({ id: editing.id, payload: { name: payload.name, description: payload.description } });
    else createMutation.mutate(payload);
  }

  const rows = (departments ?? []).filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q) || (d.description ?? "").toLowerCase().includes(q);
  });
  const busy = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Departments" }]} />
      <PageHeader
        title="Departments"
        subtitle="Organizational departments used to categorize recipients"
        actions={<Button onClick={openCreate}><Plus className="mr-1.5 h-4 w-4" />New department</Button>}
      />

      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search departments..." className="w-72" />
          {search && <span className="text-xs text-slate-500">{rows.length} of {(departments ?? []).length} shown</span>}
        </div>

        {isLoading ? <TableSkeleton rows={5} cols={6} /> : isError ? <ErrorBox message={(loadError as Error).message} /> : rows.length === 0 ? (
          <EmptyState
            title={search ? "No matches found" : "No departments yet"}
            description={search ? "Try a different search term." : "Create the first department to get started."}
            action={!search ? <Button onClick={openCreate}><Plus className="mr-1.5 h-4 w-4" />New department</Button> : undefined}
          />
        ) : (
          <TableWrap>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <Th>Code</Th>
                  <Th>Name</Th>
                  <Th>Description</Th>
                  <Th>Recipients</Th>
                  <Th>Status</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((dept) => (
                  <tr key={dept.id} className="transition-colors hover:bg-slate-50/70">
                    <Td className="font-mono text-xs font-semibold text-slate-700">{dept.code}</Td>
                    <Td className="font-medium text-slate-900">{dept.name}</Td>
                    <Td className="text-slate-500">{dept.description ?? "-"}</Td>
                    <Td className="text-slate-600">{dept._count?.recipients ?? 0}</Td>
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <StatusPill value={dept.status} />
                        <StatusToggle value={dept.status} disabled={toggleMutation.isPending} onChange={() => toggleMutation.mutate(dept.id)} />
                      </div>
                    </Td>
                    <Td right>
                      <div className="flex justify-end gap-2">
                        <EditButton title={`Edit ${dept.name}`} onClick={() => openEdit(dept)} />
                        <button type="button" title="Delete" aria-label={`Delete ${dept.name}`} onClick={() => setDeleting(dept)}
                          className="inline-flex items-center rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 shadow-sm transition-colors hover:bg-red-50">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Card>

      {dialogOpen && (
        <Modal title={editing ? "Edit department" : "New department"} onClose={() => setDialogOpen(false)}>
          <form onSubmit={onSubmit} className="space-y-4">
            {error && <ErrorBox message={error} />}
            <div>
              <Label>Code</Label>
              <Input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="HR" disabled={!!editing} required />
            </div>
            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Human Resources" autoFocus={!!editing} required />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Optional description" rows={3} />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Create"}</Button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete department?" onClose={() => setDeleting(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-900">{deleting.name}</span> will be deleted permanently. Its recipients will be kept but lose their department assignment. This cannot be undone.
            </p>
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

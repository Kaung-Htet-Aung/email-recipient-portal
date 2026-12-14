"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { applicationsService } from "@/services/applications";
import type { Application } from "@/types";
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

type FormState = { name: string; description: string };
const EMPTY: FormState = { name: "", description: "" };

export default function ApplicationsPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Application | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const { data: applications, isLoading, isError, error: loadError } = useQuery({
    queryKey: ["applications"],
    queryFn: applicationsService.list,
  });

  const createMutation = useMutation({
    mutationFn: applicationsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      setDialogOpen(false);
    },
    onError: (e: Error) => setError(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<FormState> }) =>
      applicationsService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      setDialogOpen(false);
    },
    onError: (e: Error) => setError(e.message),
  });

  const toggleMutation = useMutation({
    mutationFn: applicationsService.toggleStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
    onError: (e: Error) => window.alert(e.message),
  });

  function openCreate() {
    setEditing(null);
    setError(null);
    setForm(EMPTY);
    setDialogOpen(true);
  }

  function openEdit(app: Application) {
    setEditing(app);
    setError(null);
    setForm({ name: app.name, description: app.description ?? "" });
    setDialogOpen(true);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = { name: form.name.trim(), description: form.description.trim() || undefined };
    if (!payload.name) { setError("Name is required."); return; }
    if (editing) updateMutation.mutate({ id: editing.id, payload });
    else createMutation.mutate(payload);
  }

  const rows = (applications ?? []).filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return a.name.toLowerCase().includes(q) || (a.description ?? "").toLowerCase().includes(q);
  });
  const busy = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Applications" }]} />
      <PageHeader
        title="Applications"
        subtitle="External applications that consume recipient data"
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-1.5 h-4 w-4" />
            New application
          </Button>
        }
      />

      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search applications..." className="w-72" />
          {search && <span className="text-xs text-slate-500">{rows.length} of {(applications ?? []).length} shown</span>}
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} cols={4} />
        ) : isError ? (
          <ErrorBox message={(loadError as Error).message} />
        ) : rows.length === 0 ? (
          <EmptyState
            title={search ? "No matches found" : "No applications yet"}
            description={search ? "Try a different search term." : "Create the first application to get started."}
            action={!search ? <Button onClick={openCreate}><Plus className="mr-1.5 h-4 w-4" />New application</Button> : undefined}
          />
        ) : (
          <TableWrap>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <Th>Name</Th>
                  <Th>Approver Lists</Th>
                  <Th>Status</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((app) => (
                  <tr key={app.id} className="transition-colors hover:bg-slate-50/70">
                    <Td>
                      <div className="font-medium text-slate-900">{app.name}</div>
                      {app.description && <div className="mt-0.5 text-xs text-slate-500">{app.description}</div>}
                    </Td>
                    <Td className="text-slate-600">{app._count?.emailLists ?? 0}</Td>
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <StatusPill value={app.status} />
                        <StatusToggle value={app.status} disabled={toggleMutation.isPending} onChange={() => toggleMutation.mutate(app.id)} />
                      </div>
                    </Td>
                    <Td right>
                      <div className="flex justify-end">
                        <EditButton title={`Edit ${app.name}`} onClick={() => openEdit(app)} />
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
        <Modal title={editing ? "Edit application" : "New application"} onClose={() => setDialogOpen(false)}>
          <form onSubmit={onSubmit} className="space-y-4">
            {error && <ErrorBox message={error} />}
            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Medical Benefit Application" autoFocus required />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="What does this application do?" rows={3} />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Create"}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

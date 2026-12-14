"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Eye } from "lucide-react";
import { emailListsService, type UpdateEmailListPayload } from "@/services/email-lists";
import { applicationsService } from "@/services/applications";
import { EMAIL_LIST_CODES, EMAIL_LIST_CODE_LABELS, type EmailListCode } from "@/lib/email-list-codes";
import type { EmailList } from "@/types";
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
  Select,
  StatusPill,
  StatusToggle,
  TableSkeleton,
  TableWrap,
  Td,
  Textarea,
  Th,
} from "@/components/hr/ui";

export default function EmailListsPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EmailList | null>(null);
  const [deleting, setDeleting] = useState<EmailList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applicationFilter, setApplicationFilter] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<{ applicationId: string; code: string; description: string }>({
    applicationId: "",
    code: "",
    description: "",
  });

  const { data: applications } = useQuery({ queryKey: ["applications"], queryFn: applicationsService.list });
  const { data: lists, isLoading, isError, error: loadError } = useQuery({
    queryKey: ["email-lists", applicationFilter],
    queryFn: () => emailListsService.list(applicationFilter || undefined),
  });
  const { data: allLists } = useQuery({ queryKey: ["email-lists", "all"], queryFn: () => emailListsService.list() });

  const usedCodes = new Set(
    (allLists ?? []).filter((l) => l.applicationId === form.applicationId).map((l) => l.code),
  );
  const availableCodes = EMAIL_LIST_CODES.filter((c) => !usedCodes.has(c));

  const createMutation = useMutation({
    mutationFn: emailListsService.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["email-lists"] }); setDialogOpen(false); },
    onError: (e: Error) => setError(e.message),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateEmailListPayload }) => emailListsService.update(id, payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["email-lists"] }); setDialogOpen(false); },
    onError: (e: Error) => setError(e.message),
  });
  const toggleMutation = useMutation({
    mutationFn: emailListsService.toggleStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["email-lists"] }),
    onError: (e: Error) => window.alert(e.message),
  });
  const deleteMutation = useMutation({
    mutationFn: emailListsService.remove,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["email-lists"] }); setDeleting(null); },
    onError: (e: Error) => window.alert(e.message),
  });

  function openCreate() {
    setEditing(null); setError(null);
    setForm({ applicationId: applications?.[0]?.id || "", code: "", description: "" });
    setDialogOpen(true);
  }
  function openEdit(list: EmailList) {
    setEditing(list); setError(null);
    setForm({ applicationId: list.applicationId, code: list.code, description: list.description ?? "" });
    setDialogOpen(true);
  }
  function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (editing) {
      updateMutation.mutate({ id: editing.id, payload: { description: form.description.trim() || undefined } });
    } else {
      if (!form.applicationId) { setError("Application is required."); return; }
      if (!form.code) { setError("Code is required."); return; }
      createMutation.mutate({ applicationId: form.applicationId, code: form.code as EmailListCode, description: form.description.trim() || undefined });
    }
  }

  const rows = (lists ?? []).filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const label = EMAIL_LIST_CODE_LABELS[l.code as EmailListCode] ?? l.code;
    return l.code.toLowerCase().includes(q) || label.toLowerCase().includes(q) || (l.application?.name ?? "").toLowerCase().includes(q);
  });
  const busy = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Approver Lists" }]} />
      <PageHeader
        title="Approver Lists"
        subtitle="Recipient groups an application can resolve"
        actions={<Button onClick={openCreate}><Plus className="mr-1.5 h-4 w-4" />New approver list</Button>}
      />

      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search approver lists..." className="w-72" />
          <div className="w-full sm:w-56">
            <Select value={applicationFilter} onChange={(e) => setApplicationFilter(e.target.value)}>
              <option value="">All applications</option>
              {applications?.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </Select>
          </div>
          {search && <span className="text-xs text-slate-500">{rows.length} of {(lists ?? []).length} shown</span>}
        </div>

        {isLoading ? <TableSkeleton rows={5} cols={5} /> : isError ? <ErrorBox message={(loadError as Error).message} /> : rows.length === 0 ? (
          <EmptyState
            title={search || applicationFilter ? "No matches found" : "No approver lists yet"}
            description={search || applicationFilter ? "Try a different search or filter." : "Create the first approver list to get started."}
            action={!search && !applicationFilter ? <Button onClick={openCreate}><Plus className="mr-1.5 h-4 w-4" />New approver list</Button> : undefined}
          />
        ) : (
          <TableWrap>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <Th>Code</Th>
                  <Th>Application</Th>
                  <Th>Recipients</Th>
                  <Th>Status</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((list) => (
                  <tr key={list.id} className="transition-colors hover:bg-slate-50/70">
                    <Td className="font-mono text-xs font-semibold text-slate-800">
                      <div>{list.code}</div>
                      <div className="mt-0.5 font-sans text-xs font-normal text-slate-500">
                        {EMAIL_LIST_CODE_LABELS[list.code as EmailListCode] ?? ""}
                      </div>
                    </Td>
                    <Td className="text-slate-600">{list.application?.name ?? "-"}</Td>
                    <Td className="text-slate-600">{list._count?.recipients ?? 0}</Td>
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <StatusPill value={list.status} />
                        <StatusToggle value={list.status} disabled={toggleMutation.isPending} onChange={() => toggleMutation.mutate(list.id)} />
                      </div>
                    </Td>
                    <Td right>
                      <div className="flex justify-end gap-2">
                        <Link href={`/mail-lists/${list.id}`} title="View" aria-label={`View ${list.code}`}
                          className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50">
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <EditButton title={`Edit ${list.code}`} onClick={() => openEdit(list)} />
                        <button type="button" title="Delete" aria-label={`Delete ${list.code}`} onClick={() => setDeleting(list)}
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
        <Modal title={editing ? "Edit approver list" : "New approver list"} onClose={() => setDialogOpen(false)}>
          <form onSubmit={onSubmit} className="space-y-4">
            {error && <ErrorBox message={error} />}
            {!editing && (
              <div>
                <Label>Application</Label>
                <Select value={form.applicationId} onChange={(e) => setForm((f) => ({ ...f, applicationId: e.target.value, code: "" }))}>
                  <option value="">Select an application</option>
                  {applications?.filter((a) => a.status === "ACTIVE").map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </Select>
              </div>
            )}
            <div>
              <Label>Code</Label>
              {editing ? (
                <Input value={editing.code} disabled readOnly />
              ) : (
                <Select value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}>
                  <option value="">Select an approver list code</option>
                  {availableCodes.map((c) => <option key={c} value={c}>{c} - {EMAIL_LIST_CODE_LABELS[c]}</option>)}
                </Select>
              )}
              {editing && <p className="mt-1 text-xs text-slate-500">The approver list code cannot be changed after creation.</p>}
              {!editing && availableCodes.length === 0 && form.applicationId && (
                <p className="mt-1 text-xs text-slate-500">Both approver lists already exist for this application.</p>
              )}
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
        <Modal title="Delete approver list?" onClose={() => setDeleting(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-900">{EMAIL_LIST_CODE_LABELS[deleting.code as EmailListCode] ?? deleting.code}</span> will be deleted permanently along with all of its recipient members. This cannot be undone.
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

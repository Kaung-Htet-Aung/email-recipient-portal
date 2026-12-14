"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { emailListsService } from "@/services/email-lists";
import { EMAIL_LIST_CODE_LABELS, type EmailListCode } from "@/lib/email-list-codes";
import { recipientsService } from "@/services/recipients";
import type { RecipientType } from "@/types";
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
  Select,
  StatusPill,
  TableSkeleton,
  TableWrap,
  Td,
  Th,
} from "@/components/hr/ui";

export default function EmailListDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const queryClient = useQueryClient();

  const [addOpen, setAddOpen] = useState(false);
  const [recipientId, setRecipientId] = useState("");
  const [recipientQuery, setRecipientQuery] = useState("");
  const [recipientFocused, setRecipientFocused] = useState(false);
  const [recipientType, setRecipientType] = useState<RecipientType>("TO");
  const [role, setRole] = useState("");
  const [position, setPosition] = useState("FIRST");
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftRole, setDraftRole] = useState("");
  const [draftType, setDraftType] = useState<RecipientType>("TO");
  const [editPosition, setEditPosition] = useState("KEEP");

  const { data: list, isLoading, isError, error: loadError } = useQuery({
    queryKey: ["email-list", id],
    queryFn: () => emailListsService.get(id),
  });

  const { data: recipients } = useQuery({
    queryKey: ["recipients", "all"],
    queryFn: () => recipientsService.list({ limit: 200 }),
    enabled: addOpen,
  });

  const addMutation = useMutation({
    mutationFn: (payload: {
      recipientId: string;
      recipientType: RecipientType;
      role?: string;
      beforeRecipientId?: string;
      afterRecipientId?: string;
    }) => emailListsService.addRecipient(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["email-list", id] });
      setAddOpen(false);
      setRecipientId("");
      setRecipientQuery("");
      setRecipientFocused(false);
      setRole("");
      setPosition("FIRST");
      setError(null);
    },
    onError: (e: Error) => setError(e.message),
  });

  const removeMutation = useMutation({
    mutationFn: (recipientId: string) => emailListsService.removeRecipient(id, recipientId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["email-list", id] }),
    onError: (e: Error) => window.alert(e.message),
  });

  const updateTypeMutation = useMutation({
    mutationFn: ({
      recipientId,
      recipientType,
      role,
      beforeRecipientId,
      afterRecipientId,
    }: {
      recipientId: string;
      recipientType?: RecipientType;
      role?: string;
      beforeRecipientId?: string;
      afterRecipientId?: string;
    }) =>
      emailListsService.updateRecipientType(id, recipientId, {
        recipientType,
        role,
        beforeRecipientId,
        afterRecipientId,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["email-list", id] });
      setEditOpen(false);
    },
    onError: (e: Error) => window.alert(e.message),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Approver Lists", href: "/mail-lists" }, { label: "Loading..." }]} />
        <PageHeader title="Approver list" />
        <Card><TableSkeleton rows={6} cols={4} /></Card>
      </div>
    );
  }

  if (isError || !list) {
    return (
      <div className="space-y-4">
        <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Approver Lists", href: "/mail-lists" }, { label: "Not found" }]} />
        <PageHeader title="Approver list not found" actions={<Link href="/mail-lists" className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><ArrowLeft className="h-4 w-4" />Back to approver lists</Link>} />
        <ErrorBox message={isError ? (loadError as Error).message : "Approver list not found."} />
      </div>
    );
  }

  const members = list.recipients ?? [];
  const available = (recipients?.recipients ?? []).filter(
    (r) => !members.some((m) => m.recipientId === r.id) && r.status === "ACTIVE",
  );
  const q = recipientQuery.trim().toLowerCase();
  const filteredAvailable = q
    ? available.filter((r) => r.email.toLowerCase().includes(q) || r.name.toLowerCase().includes(q))
    : available;
  const editingMember = members.find((m) => m.id === editingId) ?? null;
  const listName = EMAIL_LIST_CODE_LABELS[list.code as EmailListCode] ?? list.code;

  return (
    <div className="space-y-4">
      <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Approver Lists", href: "/mail-lists" }, { label: listName }]} />
      <PageHeader
        title={listName}
        subtitle={`${list.code} · ${list.application?.name ?? "-"}${list.description ? ` · ${list.description}` : ""}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/mail-lists" className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            <Button onClick={() => { setError(null); setRecipientId(""); setRecipientQuery(""); setRecipientFocused(false); setRole(""); setPosition("FIRST"); setAddOpen(true); }}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add recipient
            </Button>
          </div>
        }
      />

      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <StatusPill value={list.status} />
          <span className="text-sm text-slate-500">{members.length} recipient{members.length === 1 ? "" : "s"}</span>
        </div>

        {members.length === 0 ? (
          <EmptyState
            title="No recipients in this approver list yet"
            description="Add a recipient to define who receives this list."
            action={<Button onClick={() => { setError(null); setRecipientId(""); setRecipientQuery(""); setRecipientFocused(false); setRole(""); setPosition("FIRST"); setAddOpen(true); }}><Plus className="mr-1.5 h-4 w-4" />Add recipient</Button>}
          />
        ) : (
          <TableWrap>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <Th>Name</Th>
                  <Th>Email</Th>
                  <Th>Role</Th>
                  <Th>Type</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id} className="transition-colors hover:bg-slate-50/70">
                    <Td className="font-medium text-slate-900">{m.recipient.name}</Td>
                    <Td className="text-slate-600">{m.recipient.email}</Td>
                    <Td className="text-slate-600">{m.role || <span className="text-slate-400">-</span>}</Td>
                    <Td>
                      <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">{m.recipientType}</span>
                    </Td>
                    <Td right>
                      <div className="flex justify-end gap-2">
                        <EditButton
                          title={`Edit ${m.recipient.name}`}
                          onClick={() => {
                            setDraftRole(m.role ?? "");
                            setDraftType(m.recipientType);
                            setEditPosition("KEEP");
                            setEditingId(m.id);
                            setEditOpen(true);
                          }}
                        />
                        <button
                          type="button"
                          title="Remove"
                          aria-label={`Remove ${m.recipient.name} from approver list`}
                          onClick={() => removeMutation.mutate(m.recipientId)}
                          className="inline-flex items-center rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 shadow-sm transition-colors hover:bg-red-50"
                        >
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

      {addOpen && (
        <Modal title="Add recipient" onClose={() => setAddOpen(false)} wide>
          <div className="space-y-4">
            {error && <ErrorBox message={error} />}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Position</Label>
                <Select value={position} onChange={(e) => setPosition(e.target.value)}>
                  {members.length === 0 ? (
                    <option value="FIRST">At top</option>
                  ) : (
                    <>
                      <option value="FIRST">At top</option>
                      {members.map((m) => (
                        <option key={`before-${m.id}`} value={`BEFORE:${m.id}`}>Before {m.recipient.name}</option>
                      ))}
                      {members.map((m) => (
                        <option key={`after-${m.id}`} value={`AFTER:${m.id}`}>After {m.recipient.name}</option>
                      ))}
                      <option value="LAST">At end</option>
                    </>
                  )}
                </Select>
              </div>
              <div className="relative">
                <Label>Recipient</Label>
                <Input
                  value={recipientQuery}
                  onChange={(e) => { setRecipientQuery(e.target.value); setRecipientId(""); setRecipientFocused(true); }}
                  onFocus={() => setRecipientFocused(true)}
                  onBlur={() => setRecipientFocused(false)}
                  placeholder="Type to search email or name"
                  autoComplete="off"
                />
                {recipientFocused && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-md border border-slate-200 bg-white shadow-md">
                    {available.length === 0 ? (
                      <p className="px-3 py-2 text-xs text-slate-500">No available active recipients.</p>
                    ) : filteredAvailable.length === 0 ? (
                      <p className="px-3 py-2 text-xs text-slate-500">No recipients match &quot;{recipientQuery}&quot;.</p>
                    ) : (
                      filteredAvailable.map((r) => {
                        const selected = recipientId === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onMouseDown={(e) => { e.preventDefault(); setRecipientId(r.id); setRecipientQuery(r.email); setRecipientFocused(false); }}
                            className={"flex w-full flex-col px-3 py-2 text-left text-sm transition-colors hover:bg-slate-50 " + (selected ? "bg-[#e8f3ed] text-[#006838]" : "text-slate-700")}
                          >
                            <span className="font-medium">{r.email}</span>
                            <span className="text-xs text-slate-500">{r.name}{r.employeeCode ? ` (${r.employeeCode})` : ""}</span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
                {recipientId && !recipientFocused && <p className="mt-1 text-xs text-slate-500">Selected: {available.find((r) => r.id === recipientId)?.email ?? recipientQuery}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Type</Label>
                <Select value={recipientType} onChange={(e) => setRecipientType(e.target.value as RecipientType)}>
                  <option value="TO">TO</option>
                  <option value="CC">CC</option>
                  <option value="BCC">BCC</option>
                </Select>
              </div>
              <div>
                <Label>Role</Label>
                <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. APPROVER" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button
                type="button"
                disabled={!recipientId || addMutation.isPending}
                onClick={() => {
                  const payload: {
                    recipientId: string;
                    recipientType: RecipientType;
                    role?: string;
                    beforeRecipientId?: string;
                    afterRecipientId?: string;
                  } = { recipientId, recipientType, role: role.trim() || undefined };
                  if (position === "FIRST" && members.length > 0) payload.beforeRecipientId = members[0].id;
                  else if (position === "LAST" && members.length > 0) payload.afterRecipientId = members[members.length - 1].id;
                  else if (position.startsWith("BEFORE:")) payload.beforeRecipientId = position.slice("BEFORE:".length);
                  else if (position.startsWith("AFTER:")) payload.afterRecipientId = position.slice("AFTER:".length);
                  addMutation.mutate(payload);
                }}
              >
                {addMutation.isPending ? "Adding..." : "Add"}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {editOpen && editingMember && (
        <Modal title="Edit recipient" onClose={() => setEditOpen(false)} wide>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-900">{editingMember.recipient.name}</span> · {editingMember.recipient.email}
            </p>
            <div>
              <Label>Role</Label>
              <Input value={draftRole} onChange={(e) => setDraftRole(e.target.value)} placeholder="e.g. APPROVER" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Type</Label>
                <Select value={draftType} onChange={(e) => setDraftType(e.target.value as RecipientType)}>
                  <option value="TO">TO</option>
                  <option value="CC">CC</option>
                  <option value="BCC">BCC</option>
                </Select>
              </div>
              <div>
                <Label>Position</Label>
                <Select value={editPosition} onChange={(e) => setEditPosition(e.target.value)}>
                  <option value="KEEP">Keep position</option>
                  {members.filter((m) => m.id !== editingId).map((m) => (
                    <option key={`edit-before-${m.id}`} value={`BEFORE:${m.id}`}>Before {m.recipient.name}</option>
                  ))}
                  {members.filter((m) => m.id !== editingId).map((m) => (
                    <option key={`edit-after-${m.id}`} value={`AFTER:${m.id}`}>After {m.recipient.name}</option>
                  ))}
                  <option value="FIRST">At top</option>
                  <option value="LAST">At end</option>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button
                type="button"
                disabled={updateTypeMutation.isPending}
                onClick={() => {
                  const payload: { recipientType?: RecipientType; role?: string; beforeRecipientId?: string; afterRecipientId?: string } = {};
                  const nextRole = draftRole.trim();
                  if (nextRole !== (editingMember.role ?? "")) payload.role = nextRole;
                  if (draftType !== editingMember.recipientType) payload.recipientType = draftType;
                  const otherMembers = members.filter((m) => m.id !== editingId);
                  if (editPosition === "FIRST" && otherMembers.length > 0) payload.beforeRecipientId = otherMembers[0].id;
                  else if (editPosition === "LAST" && otherMembers.length > 0) payload.afterRecipientId = otherMembers[otherMembers.length - 1].id;
                  else if (editPosition.startsWith("BEFORE:")) payload.beforeRecipientId = editPosition.slice("BEFORE:".length);
                  else if (editPosition.startsWith("AFTER:")) payload.afterRecipientId = editPosition.slice("AFTER:".length);
                  if (Object.keys(payload).length > 0) {
                    updateTypeMutation.mutate({ recipientId: editingMember.recipientId, ...payload });
                  } else {
                    setEditOpen(false);
                  }
                }}
              >
                {updateTypeMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

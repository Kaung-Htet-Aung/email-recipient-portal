"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api, ApiError } from "@/lib/api-client";
import type { AdminUser } from "@/lib/hr-types";
import {
  Button,
  Card,
  EditButton,
  EmptyState,
  ErrorBox,
  Input,
  Label,
  Modal,
  PageHeader,
  PlusIcon,
  Select,
  StatusPill,
  StatusToggle,
  TableSkeleton,
  TableWrap,
  Td,
  Th,
} from "@/components/hr/ui";

type UserRole = "ADMIN" | "HR";

function roleDescription(role: string) {
  return role === "ADMIN"
    ? "Admin can access Workflow and Employee Master."
    : "HR can access Employee Master only.";
}

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    email: "",
    name: "",
    password: "",
    role: "HR" as UserRole,
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string;
    role: UserRole;
    status: string;
    password: string;
  }>({ name: "", role: "HR", status: "ACTIVE", password: "" });

  const usersQuery = useQuery({
    queryKey: ["users"],
    queryFn: () => api.get<AdminUser[]>("/users"),
  });

  const mutation = useMutation({
    mutationFn: async (fn: () => Promise<unknown>) => fn(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setCreateOpen(false);
      setEditId(null);
      setError(null);
    },
    onError: (err) =>
      setError(err instanceof ApiError ? err.message : "Request failed"),
  });

  function submitCreate(e: React.FormEvent) {
    e.preventDefault();
    mutation.mutate(async () => {
      await api.post("/users", createForm);
      setCreateForm({ email: "", name: "", password: "", role: "HR" });
    });
  }

  function submitEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editId) return;
    const body: Record<string, unknown> = {
      name: editForm.name,
      role: editForm.role,
      status: editForm.status,
    };
    if (editForm.password) body.password = editForm.password;
    mutation.mutate(async () => {
      await api.patch(`/users/${editId}`, body);
    });
  }

  function toggleStatus(user: AdminUser, next: "ACTIVE" | "INACTIVE") {
    mutation.mutate(() => api.patch(`/users/${user.id}`, { status: next }));
  }

  const editingUser =
    editId != null ? usersQuery.data?.find((u) => u.id === editId) : undefined;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Users"
        subtitle="Accounts and role-based application access"
        actions={
          <Button
            onClick={() => {
              setCreateForm({ email: "", name: "", password: "", role: "HR" });
              setError(null);
              setCreateOpen(true);
            }}
          >
            <span className="mr-1.5 inline-flex align-[-2px]">
              <PlusIcon />
            </span>
            New user
          </Button>
        }
      />

      {error && !createOpen && editId == null && <ErrorBox message={error} />}

      {usersQuery.isLoading ? (
        <Card>
          <TableSkeleton rows={6} cols={5} />
        </Card>
      ) : usersQuery.isError ? (
        <ErrorBox message={usersQuery.error.message} />
      ) : usersQuery.data!.length === 0 ? (
        <Card>
          <EmptyState
            title="No users yet"
            description="Create the first user to get started."
            action={
              <Button onClick={() => setCreateOpen(true)}>
                <span className="mr-1.5 inline-flex align-[-2px]">
                  <PlusIcon />
                </span>
                New user
              </Button>
            }
          />
        </Card>
      ) : (
        <Card title={`Users (${usersQuery.data!.length})`}>
          <TableWrap>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="sticky top-0 border-b border-slate-200 bg-white">
                  <Th>Email</Th>
                  <Th>Name</Th>
                  <Th>Applications</Th>
                  <Th>Role</Th>
                  <Th>Status</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersQuery.data!.map((u: AdminUser) => (
                  <tr key={u.id} className="transition-colors hover:bg-slate-50/70">
                    <Td className="text-slate-600">{u.email}</Td>
                    <Td className="font-medium text-slate-900">{u.name}</Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        {u.apps.length === 0 ? (
                          <span className="text-xs text-slate-400">None</span>
                        ) : (
                          u.apps.map((app) => (
                            <span
                              key={app.appCode}
                              className="inline-flex rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-800"
                            >
                              {app.appCode === "EMAIL_PORTAL"
                                ? "Workflow"
                                : "Employee Master"}
                              {app.isDefault ? " *" : ""}
                            </span>
                          ))
                        )}
                      </div>
                    </Td>
                    <Td>
                      <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {u.role}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <StatusPill value={u.status} />
                        <StatusToggle
                          value={u.status}
                          disabled={mutation.isPending}
                          onChange={(next) => toggleStatus(u, next)}
                        />
                      </div>
                    </Td>
                    <Td right>
                      <EditButton
                        title={`Edit ${u.email}`}
                        onClick={() => {
                          setEditId(u.id);
                          setEditForm({
                            name: u.name,
                            role: u.role as UserRole,
                            status: u.status,
                            password: "",
                          });
                          setError(null);
                        }}
                      />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </Card>
      )}

      {createOpen && (
        <Modal title="New user" onClose={() => setCreateOpen(false)}>
          <form onSubmit={submitCreate} className="space-y-4">
            {error && <ErrorBox message={error} />}
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={createForm.email}
                onChange={(e) =>
                  setCreateForm((f) => ({ ...f, email: e.target.value }))
                }
                autoFocus
                required
              />
            </div>
            <div>
              <Label>Name</Label>
              <Input
                value={createForm.name}
                onChange={(e) =>
                  setCreateForm((f) => ({ ...f, name: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={createForm.password}
                onChange={(e) =>
                  setCreateForm((f) => ({ ...f, password: e.target.value }))
                }
                minLength={8}
                required
              />
            </div>
            <div>
              <Label>Role</Label>
              <Select
                value={createForm.role}
                onChange={(e) =>
                  setCreateForm((f) => ({
                    ...f,
                    role: e.target.value as UserRole,
                  }))
                }
              >
                <option value="HR">HR</option>
                <option value="ADMIN">ADMIN</option>
              </Select>
              <p className="mt-1 text-xs text-slate-500">
                {roleDescription(createForm.role)}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Creating..." : "Create user"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {editingUser && (
        <Modal
          title={`Edit ${editingUser.email}`}
          onClose={() => setEditId(null)}
        >
          <form onSubmit={submitEdit} className="space-y-4">
            {error && <ErrorBox message={error} />}
            <div>
              <Label>Name</Label>
              <Input
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, name: e.target.value }))
                }
                autoFocus
                required
              />
            </div>
            <div>
              <Label>Role</Label>
              <Select
                value={editForm.role}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    role: e.target.value as UserRole,
                  }))
                }
              >
                <option value="HR">HR</option>
                <option value="ADMIN">ADMIN</option>
              </Select>
              <p className="mt-1 text-xs text-slate-500">
                {roleDescription(editForm.role)}
              </p>
            </div>
            <div>
              <Label>Status</Label>
              <Select
                value={editForm.status}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, status: e.target.value }))
                }
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </Select>
            </div>
            <div>
              <Label>New password (leave blank to keep current)</Label>
              <Input
                type="password"
                value={editForm.password}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, password: e.target.value }))
                }
                minLength={8}
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditId(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

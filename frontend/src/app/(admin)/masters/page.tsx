"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { api, ApiError } from "@/lib/hr-api";
import type { Master } from "@/lib/hr-types";
import {
  Button,
  Card,
  EditButton,
  EmptyState,
  ErrorBox,
  FilterChip,
  Input,
  Label,
  Modal,
  PageHeader,
  PlusIcon,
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

const RESOURCES: {
  key: string;
  label: string;
  path: string;
  name: string;
  hasLevel?: boolean;
  hasAddress?: boolean;
  hasArea?: boolean;
  readonly?: boolean;
}[] = [
  { key: "departments", label: "Departments", path: "departments", name: "Department" },
  { key: "positions", label: "Positions", path: "positions", name: "Position" },
  { key: "job-grades", label: "Job grades", path: "job-grades", name: "Job grade", hasLevel: true },
  { key: "employee-types", label: "Employee types", path: "employee-types", name: "Employee type" },
  {
    key: "employee-categories",
    label: "Employee categories",
    path: "employee-categories",
    name: "Employee category",
  },
  { key: "areas", label: "Areas", path: "areas", name: "Area" },
  {
    key: "office-locations",
    label: "Office locations",
    path: "office-locations",
    name: "Office location",
    hasAddress: true,
    hasArea: true,
  },
  { key: "genders", label: "Genders", path: "genders", name: "Gender", readonly: true },
];

type StatusFilter = "" | "ACTIVE" | "INACTIVE";

const EMPTY_FORM = { name: "", status: "ACTIVE", level: "", address: "", area: "" };

export default function MastersPage() {
  const [active, setActive] = useState(RESOURCES[0].key);
  const resource = RESOURCES.find((r) => r.key === active)!;
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");

  // One query for every tab: gives per-tab counts and instant client-side filtering.
  const allQuery = useQuery({
    queryKey: ["masters", "all"],
    queryFn: async () => {
      const lists = await Promise.all(RESOURCES.map((r) => api.get<Master[]>(`/master/${r.path}`)));
      return Object.fromEntries(RESOURCES.map((r, i) => [r.key, lists[i]])) as Record<string, Master[]>;
    },
    staleTime: 30_000,
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_FORM);
  const [editCode, setEditCode] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const modalOpen = createOpen || editCode != null;

  const mutation = useMutation({
    mutationFn: async (fn: () => Promise<unknown>) => fn(),
    onSuccess: () => {
      // Prefix matches cover every masters cache (tabs, form dropdowns,
      // list filters); employee caches embed master names, so they go too.
      queryClient.invalidateQueries({ queryKey: ["masters"] });
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employee"] });
      setCreateOpen(false);
      setCreateForm(EMPTY_FORM);
      setEditCode(null);
      setError(null);
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : "Request failed"),
  });

  function switchTab(key: string) {
    setActive(key);
    setSearch("");
    setStatusFilter("");
    setEditCode(null);
    setError(null);
  }

  function openCreate() {
    setCreateForm(EMPTY_FORM);
    setError(null);
    setCreateOpen(true);
  }

  function submitCreate(e: React.FormEvent) {
    e.preventDefault();
    const body: Record<string, unknown> = {
      name: createForm.name.trim(),
      status: createForm.status,
    };
    if (resource.hasLevel && createForm.level) body.level = Number(createForm.level);
    if (resource.hasAddress && createForm.address.trim()) body.address = createForm.address.trim();
    if (resource.hasArea) body.area = createForm.area || null;
    mutation.mutate(() => api.post(`/master/${resource.path}`, body));
  }

  function startEdit(m: Master) {
    setEditCode(m.code);
    setEditForm({
      name: m.name,
      status: m.status,
      level: m.level != null ? String(m.level) : "",
      address: m.address ?? "",
      area: m.area ?? "",
    });
    setError(null);
  }

  function submitEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editCode) return;
    const body: Record<string, unknown> = {
      name: editForm.name.trim(),
      status: editForm.status,
    };
    if (resource.hasLevel) body.level = editForm.level ? Number(editForm.level) : null;
    if (resource.hasAddress) body.address = editForm.address.trim() ? editForm.address.trim() : null;
    if (resource.hasArea) body.area = editForm.area || null;
    mutation.mutate(() => api.patch(`/master/${resource.path}/${editCode}`, body));
  }

  function toggleStatus(m: Master, next: "ACTIVE" | "INACTIVE") {
    mutation.mutate(() => api.patch(`/master/${resource.path}/${m.code}`, { status: next }));
  }

  const rows = allQuery.data?.[resource.key] ?? [];

  // Offices store their area as a code; resolve it for display.
  const areaName = (code: string): string =>
    allQuery.data?.["areas"]?.find((a) => a.code === code)?.name ?? code;

  const counts = useMemo(() => {
    const all = rows.length;
    const activeCount = rows.filter((m) => m.status === "ACTIVE").length;
    return { all, active: activeCount, inactive: all - activeCount };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (m) =>
        (!statusFilter || m.status === statusFilter) &&
        (!q || m.name.toLowerCase().includes(q)),
    );
  }, [rows, search, statusFilter]);

  const filtering = search.trim() !== "" || statusFilter !== "";
  const editingName = editCode != null ? rows.find((m) => m.code === editCode)?.name : undefined;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Masters"
        subtitle="Lookup values used across employee records"
        actions={
          !resource.readonly && (
            <Button onClick={openCreate}>
              <span className="mr-1.5 inline-flex align-[-2px]">
                <PlusIcon />
              </span>
              New {resource.name}
            </Button>
          )
        }
      />

      <div className="flex flex-wrap gap-1 border-b border-slate-200">
        {RESOURCES.map((r) => {
          const count = allQuery.data?.[r.key]?.length;
          const isActive = active === r.key;
          return (
            <button
              key={r.key}
              onClick={() => switchTab(r.key)}
              className={`-mb-px flex items-center gap-1.5 rounded-t-md border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                ? "border-green-800 text-green-800"
                : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              {r.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                  isActive
                    ? "bg-green-100 text-green-800"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {count ?? "…"}
              </span>
            </button>
          );
        })}
      </div>

      {error && !modalOpen && <ErrorBox message={error} />}

      <Card>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={`Search ${resource.label.toLowerCase()}…`}
            className="w-64"
          />
          <div className="flex items-center gap-1.5">
            <FilterChip active={statusFilter === ""} onClick={() => setStatusFilter("")}>
              All · {counts.all}
            </FilterChip>
            <FilterChip active={statusFilter === "ACTIVE"} onClick={() => setStatusFilter("ACTIVE")}>
              Active · {counts.active}
            </FilterChip>
            <FilterChip
              active={statusFilter === "INACTIVE"}
              onClick={() => setStatusFilter("INACTIVE")}
            >
              Inactive · {counts.inactive}
            </FilterChip>
          </div>
          {filtering && (
            <span className="text-xs tabular-nums text-slate-500">
              {filtered.length} of {rows.length} shown
            </span>
          )}
        </div>

        {allQuery.isLoading ? (
          <TableSkeleton
            rows={8}
            cols={
              3 +
              (resource.hasLevel ? 1 : 0) +
              (resource.hasAddress ? 1 : 0) +
              (resource.hasArea ? 1 : 0)
            }
          />
        ) : allQuery.isError ? (
          <ErrorBox message={allQuery.error.message} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={filtering ? "No matches found" : `No ${resource.label.toLowerCase()} yet`}
            description={
              filtering
                ? "Try a different search term or clear the filters."
                : `Create the first ${resource.name.toLowerCase()} to get started.`
            }
            action={
              filtering ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                !resource.readonly && (
                  <Button onClick={openCreate}>
                    <span className="mr-1.5 inline-flex align-[-2px]">
                      <PlusIcon />
                    </span>
                    New {resource.name}
                  </Button>
                )
              )
            }
          />
        ) : (
          <TableWrap>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="sticky top-0 border-b border-slate-200 bg-white">
                  <Th>Name</Th>
                  {resource.hasLevel && <Th>Level</Th>}
                  {resource.hasAddress && <Th>Address</Th>}
                  {resource.hasArea && <Th>Area</Th>}
                  <Th>Status</Th>
                  {!resource.readonly && <Th right>Actions</Th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((m: Master) => (
                  <tr key={m.code} className="transition-colors hover:bg-slate-50/70">
                    <Td className="font-medium text-slate-900">{m.name}</Td>
                    {resource.hasLevel && (
                      <Td className="tabular-nums text-slate-500">{m.level ?? "—"}</Td>
                    )}
                    {resource.hasAddress && (
                      <Td className="max-w-xs truncate text-slate-500">{m.address ?? "—"}</Td>
                    )}
                    {resource.hasArea && (
                      <Td className="text-slate-500">{m.area ? areaName(m.area) : "—"}</Td>
                    )}
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <StatusPill value={m.status} />
                        {!resource.readonly && (
                          <StatusToggle
                            value={m.status}
                            disabled={mutation.isPending}
                            onChange={(next) => toggleStatus(m, next)}
                          />
                        )}
                      </div>
                    </Td>
                    {!resource.readonly && (
                      <Td right>
                        <EditButton title={`Edit ${m.name}`} onClick={() => startEdit(m)} />
                      </Td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Card>

      {createOpen && !resource.readonly && (
        <Modal title={`New ${resource.name}`} onClose={() => setCreateOpen(false)}>
          <form onSubmit={submitCreate} className="space-y-4">
            {error && <ErrorBox message={error} />}
            <div>
              <Label>Name</Label>
              <Input
                value={createForm.name}
                onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                placeholder={`e.g. ${resource.name} name`}
                autoFocus
                required
              />
              <p className="mt-1 text-xs text-slate-500">A code is generated automatically.</p>
            </div>
            {resource.hasLevel && (
              <div>
                <Label>Level</Label>
                <Input
                  type="number"
                  min={1}
                  value={createForm.level}
                  onChange={(e) => setCreateForm((f) => ({ ...f, level: e.target.value }))}
                  placeholder="e.g. 1"
                />
              </div>
            )}
            {resource.hasArea && (
              <div>
                <Label>Area</Label>
                <Select
                  value={createForm.area}
                  onChange={(e) => setCreateForm((f) => ({ ...f, area: e.target.value }))}
                  required
                >
                  <option value="" disabled>
                    Select area…
                  </option>
                  {(allQuery.data?.["areas"] ?? [])
                    .filter((a) => a.status === "ACTIVE" || a.code === createForm.area)
                    .map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.name}
                      </option>
                    ))}
                </Select>
              </div>
            )}
            {resource.hasAddress && (
              <div>
                <Label>Address</Label>
                <Textarea
                  value={createForm.address}
                  onChange={(e) => setCreateForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="Office address"
                  rows={2}
                />
              </div>
            )}
            <div>
              <Label>Status</Label>
              <Select
                value={createForm.status}
                onChange={(e) => setCreateForm((f) => ({ ...f, status: e.target.value }))}
              >
                <option>ACTIVE</option>
                <option>INACTIVE</option>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Creating…" : "Create"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {editCode != null && !resource.readonly && (
        <Modal title={`Edit ${editingName ?? resource.name}`} onClose={() => setEditCode(null)}>
          <form onSubmit={submitEdit} className="space-y-4">
            {error && <ErrorBox message={error} />}
            <div>
              <Label>Name</Label>
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                autoFocus
                required
              />
            </div>
            {resource.hasLevel && (
              <div>
                <Label>Level</Label>
                <Input
                  type="number"
                  min={1}
                  value={editForm.level}
                  onChange={(e) => setEditForm((f) => ({ ...f, level: e.target.value }))}
                  placeholder="Level"
                />
              </div>
            )}
            {resource.hasArea && (
              <div>
                <Label>Area</Label>
                <Select
                  value={editForm.area}
                  onChange={(e) => setEditForm((f) => ({ ...f, area: e.target.value }))}
                  required
                >
                  <option value="" disabled>
                    Select area…
                  </option>
                  {(allQuery.data?.["areas"] ?? [])
                    .filter((a) => a.status === "ACTIVE" || a.code === editForm.area)
                    .map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.name}
                      </option>
                    ))}
                </Select>
              </div>
            )}
            {resource.hasAddress && (
              <div>
                <Label>Address</Label>
                <Textarea
                  value={editForm.address}
                  onChange={(e) => setEditForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="Office address"
                  rows={2}
                />
              </div>
            )}
            <div>
              <Label>Status</Label>
              <div className="flex items-center gap-2.5">
                <StatusToggle
                  value={editForm.status}
                  onChange={(next) => setEditForm((f) => ({ ...f, status: next }))}
                />
                <StatusPill value={editForm.status} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setEditCode(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

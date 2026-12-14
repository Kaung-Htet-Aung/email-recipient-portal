"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/hr-api";
import type { AuditLog, Paged } from "@/lib/hr-types";
import { Button, Card, EmptyState, ErrorBox, PageHeader, SearchInput, Select, TableSkeleton, TableWrap, Td, Th } from "@/components/hr/ui";

function AuditRow({
  log,
  open,
  onToggle,
}: {
  log: AuditLog;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer transition-colors hover:bg-slate-50/70">
        <Td className="whitespace-nowrap text-xs tabular-nums text-slate-500">
          {new Date(log.createdAt).toLocaleString()}
        </Td>
        <Td>
          {log.actorName}
          <span className="ml-1 text-xs text-slate-400">{log.actorType}</span>
        </Td>
        <Td className="font-mono text-xs text-green-800">{log.action}</Td>
        <Td className="text-xs">{log.entityType}</Td>
        <Td className="font-mono text-xs">{log.entityKey}</Td>
      </tr>
      {open && (
        <tr className="bg-slate-50/70">
          <td colSpan={5} className="px-4 py-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Before</p>
                <pre className="mt-1 max-h-48 overflow-auto rounded bg-white p-2 text-xs text-slate-700">
                  {JSON.stringify(log.beforeData, null, 2) ?? "—"}
                </pre>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">After</p>
                <pre className="mt-1 max-h-48 overflow-auto rounded bg-white p-2 text-xs text-slate-700">
                  {JSON.stringify(log.afterData, null, 2) ?? "—"}
                </pre>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

const ACTION_OPTIONS = [
  "EMPLOYEE.CREATED",
  "EMPLOYEE.UPDATED",
  "EMPLOYEE.STATUS_CHANGED",
  "EMPLOYEE.DEACTIVATED",
  "EMPLOYEE.REACTIVATED",
  "DEPARTMENT.CREATED",
  "DEPARTMENT.UPDATED",
  "POSITION.CREATED",
  "POSITION.UPDATED",
  "JOB_GRADE.CREATED",
  "JOB_GRADE.UPDATED",
  "EMPLOYEE_TYPE.CREATED",
  "EMPLOYEE_TYPE.UPDATED",
  "EMPLOYEE_CATEGORY.CREATED",
  "EMPLOYEE_CATEGORY.UPDATED",
  "OFFICE_LOCATION.CREATED",
  "OFFICE_LOCATION.UPDATED",
  "AREA.CREATED",
  "AREA.UPDATED",
  "APPLICATION_CLIENT.CREATED",
  "APPLICATION_CLIENT.UPDATED",
  "APPLICATION_CLIENT.KEY_REGENERATED",
  "ADMIN_USER.CREATED",
  "ADMIN_USER.UPDATED",
];

export default function AuditPage() {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState("");
  const [action, setAction] = useState("");
  const [actor, setActor] = useState("");
  const [hours, setHours] = useState("");
  const [applied, setApplied] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  const params = new URLSearchParams({ page: String(page), pageSize: "20" });
  if (entity) params.set("entityType", entity);
  if (action) params.set("action", action);
  if (actor) params.set("actorName", actor);
  if (hours) params.set("hours", hours);

  const logsQuery = useQuery({
    queryKey: ["audit", params.toString(), applied],
    queryFn: () => api.get<Paged<AuditLog>>(`/audit-logs?${params.toString()}`),
    enabled: applied,
  });

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setApplied(true);
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Employee Audit" subtitle="Every change, who made it and when" />

      <Card>
        <form onSubmit={applyFilters} className="flex flex-wrap items-end gap-2.5">
          <div className="min-w-52 flex-1">
            <SearchInput
              placeholder="Entity key (e.g. EMP000001)"
              value={entity}
              onChange={setEntity}
            />
          </div>
          <div className="min-w-48">
            <Select value={action} onChange={(e) => setAction(e.target.value)}>
              <option value="">All actions</option>
              {ACTION_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </Select>
          </div>
          <div className="min-w-40">
            <SearchInput placeholder="Actor name" value={actor} onChange={setActor} />
          </div>
          <div className="min-w-28">
            <Select value={hours} onChange={(e) => setHours(e.target.value)}>
              <option value="">All time</option>
              <option value="1">Last 1h</option>
              <option value="24">Last 24h</option>
              <option value="168">Last 7d</option>
            </Select>
          </div>
          <Button type="submit" variant="secondary">
            Apply
          </Button>
        </form>
      </Card>

      {logsQuery.isLoading ? (
        <Card>
          <TableSkeleton rows={10} cols={5} />
        </Card>
      ) : logsQuery.isError ? (
        <ErrorBox message={logsQuery.error.message} />
      ) : !logsQuery.data ? (
        <Card>
          <EmptyState
            title="No logs loaded yet"
            description="Set your filters and press Apply to load audit logs."
          />
        </Card>
      ) : logsQuery.data.data.length === 0 ? (
        <Card>
          <EmptyState
            title="No logs match"
            description="Try widening the time range or clearing a filter."
          />
        </Card>
      ) : (
        <Card>
          <TableWrap>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="sticky top-0 border-b border-slate-200 bg-white">
                  <Th>When</Th>
                  <Th>Actor</Th>
                  <Th>Action</Th>
                  <Th>Entity</Th>
                  <Th>Key</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logsQuery.data.data.map((log) => (
                  <AuditRow
                    key={log.id}
                    log={log}
                    open={openId === log.id}
                    onToggle={() => setOpenId(openId === log.id ? null : log.id)}
                  />
                ))}
              </tbody>
            </table>
          </TableWrap>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm tabular-nums text-slate-500">{logsQuery.data.meta.total} log(s)</span>
            <div className="flex items-center gap-2">
              <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Prev
              </Button>
              <span className="text-sm tabular-nums text-slate-500">
                Page {logsQuery.data.meta.page} of {logsQuery.data.meta.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= logsQuery.data.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
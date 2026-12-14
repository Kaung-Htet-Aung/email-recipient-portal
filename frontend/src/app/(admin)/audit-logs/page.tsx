"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { auditService } from "@/services/audit";
import { EmployeePagination } from "@/components/hr/employees/employee-pagination";
import {
  Breadcrumb,
  Card,
  EmptyState,
  ErrorBox,
  PageHeader,
  TableSkeleton,
  TableWrap,
  Td,
  Th,
} from "@/components/hr/ui";

const PAGE_SIZE = 20;

const ACTION_STYLE: Record<string, string> = {
  CREATE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  UPDATE: "bg-blue-50 text-blue-700 ring-blue-200",
  DELETE: "bg-red-50 text-red-700 ring-red-200",
  TOGGLE_STATUS: "bg-amber-50 text-amber-700 ring-amber-200",
  LOGIN: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  GENERATE_API_KEY: "bg-violet-50 text-violet-700 ring-violet-200",
  REVOKE_API_KEY: "bg-orange-50 text-orange-700 ring-orange-200",
};

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["audit-logs", page],
    queryFn: () => auditService.list({ page, limit: PAGE_SIZE }),
  });

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const logs = data?.logs ?? [];

  return (
    <div className="space-y-4">
      <Breadcrumb items={[{ label: "Home", href: "/dashboard" }, { label: "Audit Logs" }]} />
      <PageHeader title="Audit Logs" subtitle="A record of administrative actions in the portal" />

      <Card>
        {isLoading ? (
          <TableSkeleton rows={8} cols={5} />
        ) : isError ? (
          <ErrorBox message={(error as Error).message} />
        ) : logs.length === 0 ? (
          <EmptyState title="No audit logs yet" description="Administrative actions will appear here." />
        ) : (
          <>
            <TableWrap>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <Th>When</Th>
                    <Th>Admin</Th>
                    <Th>Action</Th>
                    <Th>Entity</Th>
                    <Th>Details</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="align-top transition-colors hover:bg-slate-50/70">
                      <Td className="whitespace-nowrap text-xs text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </Td>
                      <Td className="text-slate-700">
                        {log.userId ? <span className="font-mono text-xs text-slate-500">User #{log.userId}</span> : <span className="text-slate-400">System</span>}
                      </Td>
                      <Td>
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${ACTION_STYLE[log.action] ?? "bg-slate-100 text-slate-600 ring-slate-200"}`}>
                          {log.action.replace(/_/g, " ")}
                        </span>
                      </Td>
                      <Td className="text-slate-700">
                        {log.entityType}
                        {log.entityId && <span className="font-mono text-xs text-slate-400"> (#{log.entityId.slice(0, 8)})</span>}
                      </Td>
                      <Td className="max-w-xs">
                        {log.newValue !== undefined && log.newValue !== null ? (
                          <pre className="max-h-24 overflow-auto rounded bg-slate-50 p-2 font-mono text-[11px] text-slate-600">{JSON.stringify(log.newValue, null, 2)}</pre>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <EmployeePagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPageChange={setPage} />
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

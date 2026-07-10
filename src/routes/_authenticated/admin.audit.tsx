import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listAuditLogs, getMyRoles } from "@/lib/complaints.functions";
import { Input } from "@/components/ui/input";
import { ShieldAlert, ScrollText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/audit")({
  head: () => ({ meta: [{ title: "Audit log — VisionForge" }] }),
  component: AuditLogs,
});

function AuditLogs() {
  const rolesFn = useServerFn(getMyRoles);
  const listFn = useServerFn(listAuditLogs);
  const [actionFilter, setActionFilter] = useState("");

  const { data: roles, isLoading: rolesLoading } = useQuery({
    queryKey: ["my-roles"],
    queryFn: () => rolesFn(),
  });

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["audit-logs", actionFilter],
    queryFn: () => listFn({ data: { action: actionFilter || undefined, limit: 200 } }),
    enabled: !!roles?.isAdmin,
  });

  if (rolesLoading) {
    return <div className="mx-auto max-w-5xl px-6 py-16 text-center text-muted-foreground">Loading…</div>;
  }
  if (!roles?.isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <div className="glass-panel rounded-2xl p-10">
          <ShieldAlert className="h-10 w-10 mx-auto text-destructive" />
          <h1 className="mt-4 text-2xl font-bold">Admins only</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 grid place-items-center rounded-xl bg-gradient-primary shadow-glow-cyan">
          <ScrollText className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Audit log</h1>
          <p className="text-muted-foreground text-sm">Status changes and image events for traceability.</p>
        </div>
      </div>

      <div className="mt-6 max-w-sm">
        <Input
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          placeholder="Filter by action (e.g. complaint.status_changed)"
        />
      </div>

      <div className="mt-6 glass-panel rounded-2xl divide-y divide-border/60">
        {isLoading ? (
          <div className="p-10 text-center text-muted-foreground">Loading…</div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">No audit events yet.</div>
        ) : (
          logs.map((l: any) => (
            <div key={l.id} className="p-4 flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">{l.action}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(l.created_at).toLocaleString()}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                actor <code className="px-1 rounded bg-secondary">{String(l.actor_id).slice(0, 8)}</code>
                {l.target_id && (
                  <>
                    {" · "}target <code className="px-1 rounded bg-secondary">{String(l.target_id).slice(0, 8)}</code>
                  </>
                )}
              </div>
              {l.details && Object.keys(l.details).length > 0 && (
                <pre className="mt-1 text-xs bg-secondary/50 rounded p-2 overflow-x-auto">
                  {JSON.stringify(l.details, null, 2)}
                </pre>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
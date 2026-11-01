import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  listAllComplaints,
  updateComplaintStatus,
  getMyRoles,
  signComplaintImage,
} from "@/lib/complaints.functions";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ShieldAlert, Building2, MapPin, ScrollText } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — VisionForge" }] }),
  component: Admin,
});

const STATUSES = ["pending", "under_review", "assigned", "in_progress", "resolved", "closed"];
const DEPARTMENTS = [
  "Roads Department",
  "Sanitation Department",
  "Water Supply Department",
  "Electricity Department",
  "Drainage Department",
  "Public Works Department",
  "Municipality",
];
const PRIORITIES = ["low", "medium", "high", "critical"];

function Admin() {
  const rolesFn = useServerFn(getMyRoles);
  const listFn = useServerFn(listAllComplaints);
  const updateFn = useServerFn(updateComplaintStatus);
  const signFn = useServerFn(signComplaintImage);
  const qc = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [prFilter, setPrFilter] = useState<string>("all");

  const { data: roles, isLoading: rolesLoading } = useQuery({
    queryKey: ["my-roles"],
    queryFn: () => rolesFn(),
  });

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["admin-complaints", statusFilter, deptFilter, prFilter],
    queryFn: () =>
      listFn({
        data: {
          status: statusFilter === "all" ? undefined : statusFilter,
          department: deptFilter === "all" ? undefined : deptFilter,
          priority: prFilter === "all" ? undefined : prFilter,
        },
      }),
    enabled: !!roles?.isAdmin,
  });

  const mutate = useMutation({
    mutationFn: (v: { id: string; status: string }) =>
      updateFn({ data: { id: v.id, status: v.status as any } }),
    onSuccess: () => {
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["admin-complaints"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to update"),
  });

  if (rolesLoading) {
    return <div className="mx-auto max-w-6xl px-6 py-16 text-center text-muted-foreground">Loading…</div>;
  }
  if (!roles?.isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <div className="glass-panel rounded-2xl p-10">
          <ShieldAlert className="h-10 w-10 mx-auto text-destructive" />
          <h1 className="mt-4 text-2xl font-bold">Admins only</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Your account doesn't have admin privileges. Ask a workspace owner to grant the
            <code className="mx-1 px-1.5 py-0.5 rounded bg-secondary text-xs">admin</code>
            role in the <code className="mx-1 px-1.5 py-0.5 rounded bg-secondary text-xs">user_roles</code> table.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <div className="mt-1 flex items-center justify-between gap-3 flex-wrap">
        <p className="text-muted-foreground">Triage and update every civic complaint.</p>
        <Link
          to="/admin/audit"
          className="inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg glass-panel hover:border-primary/60"
        >
          <ScrollText className="h-4 w-4" /> Audit log
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open complaints" value={complaints.filter((c: any) => !["resolved", "closed"].includes(c.status)).length} />
        <StatCard label="Awaiting triage" value={complaints.filter((c: any) => c.status === "pending").length} />
        <StatCard label="High or critical" value={complaints.filter((c: any) => ["high", "critical"].includes(c.priority)).length} />
        <StatCard label="Resolved / closed" value={complaints.filter((c: any) => ["resolved", "closed"].includes(c.status)).length} />
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={["all", ...STATUSES]} />
        <FilterSelect label="Department" value={deptFilter} onChange={setDeptFilter} options={["all", ...DEPARTMENTS]} />
        <FilterSelect label="Priority" value={prFilter} onChange={setPrFilter} options={["all", ...PRIORITIES]} />
      </div>

      <div className="mt-6 grid gap-3">
        {isLoading ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-muted-foreground">Loading…</div>
        ) : complaints.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-muted-foreground">
            No complaints match your filters.
          </div>
        ) : (
          complaints.map((c: any) => (
            <AdminRow key={c.id} c={c} onStatus={(s) => mutate.mutate({ id: c.id, status: s })} signFn={signFn} />
          ))
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-panel rounded-2xl p-4">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o === "all" ? `All ${label.toLowerCase()}` : o.replace(/_/g, " ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function AdminRow({
  c,
  onStatus,
  signFn,
}: {
  c: any;
  onStatus: (s: string) => void;
  signFn: ReturnType<typeof useServerFn<typeof signComplaintImage>>;
}) {
  const { data: img } = useQuery({
    queryKey: ["sign-img", c.image_url],
    queryFn: () => signFn({ data: { path: c.image_url } }),
    staleTime: 60_000,
  });
  return (
    <div className="glass-panel rounded-2xl p-4 flex gap-4 items-start">
      {img?.url ? (
        <img src={img.url} alt="" className="h-24 w-24 rounded-lg object-cover" />
      ) : (
        <div className="h-24 w-24 rounded-lg bg-secondary" />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{c.category}</span>
          <PriorityBadge priority={c.priority} />
        </div>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{c.description}</p>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Building2 className="h-3 w-3" /> {c.department}</span>
          {c.reporter_name && <span>👤 {c.reporter_name} · {c.reporter_phone ?? ""}</span>}
          {c.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {c.location}</span>}
          <span>{new Date(c.created_at).toLocaleDateString()}</span>
        </div>
      </div>
      <div className="w-44">
        <Select value={c.status} onValueChange={onStatus}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="mt-2"><StatusBadge status={c.status} /></div>
      </div>
    </div>
  );
}
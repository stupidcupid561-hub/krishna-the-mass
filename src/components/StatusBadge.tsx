import { cn } from "@/lib/utils";

const MAP: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-muted text-muted-foreground border-border" },
  under_review: { label: "Under Review", className: "bg-warning/15 text-warning border-warning/40" },
  assigned: { label: "Assigned", className: "bg-accent/15 text-accent border-accent/40" },
  in_progress: { label: "In Progress", className: "bg-primary/15 text-primary border-primary/40" },
  resolved: { label: "Resolved", className: "bg-success/15 text-success border-success/40" },
  closed: { label: "Closed", className: "bg-muted text-muted-foreground border-border" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = MAP[status] ?? MAP.pending;
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", s.className)}>
      {s.label}
    </span>
  );
}

const P: Record<string, string> = {
  low: "bg-muted text-muted-foreground border-border",
  medium: "bg-primary/15 text-primary border-primary/40",
  high: "bg-warning/15 text-warning border-warning/40",
  critical: "bg-destructive/20 text-destructive border-destructive/50",
};

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide", P[priority] ?? P.medium)}>
      {priority}
    </span>
  );
}
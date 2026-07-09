import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMyComplaints } from "@/lib/complaints.functions";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { Plus, FileText, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — VisionForge" }] }),
  component: Dashboard,
});

function Dashboard() {
  const fetchList = useServerFn(listMyComplaints);
  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["my-complaints"],
    queryFn: () => fetchList(),
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Your complaints</h1>
          <p className="text-muted-foreground mt-1">Every issue you've reported, in one place.</p>
        </div>
        <Button asChild size="lg" className="bg-gradient-primary text-primary-foreground shadow-glow-cyan">
          <Link to="/report">
            <Plus className="h-4 w-4" /> Report new issue
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-muted-foreground">Loading…</div>
        ) : complaints.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center">
            <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No complaints yet</h3>
            <p className="text-sm text-muted-foreground mt-1">Report your first civic issue in seconds.</p>
            <Button asChild className="mt-6 bg-gradient-primary text-primary-foreground">
              <Link to="/report">Report an issue</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-3">
            {complaints.map((c: any) => (
              <Link
                key={c.id}
                to="/complaints/$id"
                params={{ id: c.id }}
                className="glass-panel rounded-2xl p-5 flex items-center gap-4 hover:shadow-glow-cyan transition-shadow group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{c.category}</span>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground">{c.department}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{c.description}</p>
                  <div className="flex gap-2 mt-2">
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
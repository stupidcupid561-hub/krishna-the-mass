import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getComplaint } from "@/lib/complaints.functions";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { ArrowLeft, MapPin, Building2, Sparkles, User, Phone, Home, BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/complaints/$id")({
  head: () => ({ meta: [{ title: "Complaint — VisionForge" }] }),
  component: ComplaintDetail,
});

const TIMELINE = ["pending", "under_review", "assigned", "in_progress", "resolved"];

function ComplaintDetail() {
  const { id } = Route.useParams();
  const fetchOne = useServerFn(getComplaint);
  const { data, isLoading } = useQuery({
    queryKey: ["complaint", id],
    queryFn: () => fetchOne({ data: { id } }),
  });

  if (isLoading) {
    return <div className="mx-auto max-w-4xl px-6 py-16 text-center text-muted-foreground">Loading…</div>;
  }
  if (!data) return null;
  const c = data.complaint as any;
  const stepIdx = TIMELINE.indexOf(c.status);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>

      <div className="mt-6 glass-panel rounded-2xl overflow-hidden">
        {data.signedImageUrl && (
          <img src={data.signedImageUrl} alt={c.category} className="w-full max-h-96 object-cover" />
        )}
        <div className="p-6">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold">{c.category}</h1>
            <StatusBadge status={c.status} />
            <PriorityBadge priority={c.priority} />
          </div>
          <p className="text-muted-foreground mt-3">{c.description}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-4 w-4" /> {c.department}
            </span>
            {c.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {c.location}
              </span>
            )}
            <span>Reported {new Date(c.created_at).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-6 glass-panel rounded-2xl p-6">
        <h3 className="font-semibold mb-4">Status timeline</h3>
        <div className="flex items-center justify-between gap-2">
          {TIMELINE.map((s, i) => (
            <div key={s} className="flex-1 flex flex-col items-center gap-2 text-center">
              <div
                className={`h-3 w-3 rounded-full ${i <= stepIdx ? "bg-primary shadow-glow-cyan" : "bg-border"}`}
              />
              <div className={`text-xs ${i <= stepIdx ? "text-foreground" : "text-muted-foreground"}`}>
                {s.replace("_", " ")}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">Reported by</h3>
          {c.reporter_name && (
            <span className="inline-flex items-center gap-1 text-xs text-primary font-medium">
              <BadgeCheck className="h-3.5 w-3.5" /> Verified reporter
            </span>
          )}
        </div>
        <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" /> {c.reporter_name ?? "—"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" /> {c.reporter_phone ?? "—"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Home className="h-3.5 w-3.5" /> {c.reporter_address ?? "—"}
          </span>
        </div>
      </div>

      {c.ai_analysis && (
        <div className="mt-6 glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h3 className="font-semibold">AI analysis</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-3">{c.ai_analysis.summary}</p>
          {typeof c.ai_analysis.confidence === "number" && (
            <p className="text-xs text-muted-foreground mt-2">
              Confidence: {(c.ai_analysis.confidence * 100).toFixed(0)}%
            </p>
          )}
        </div>
      )}
    </div>
  );
}
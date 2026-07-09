import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { analyzeAndCreateComplaint } from "@/lib/complaints.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Upload, Sparkles, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/report")({
  head: () => ({ meta: [{ title: "Report an issue — VisionForge" }] }),
  component: Report,
});

function Report() {
  const navigate = useNavigate();
  const submit = useServerFn(analyzeAndCreateComplaint);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function onFile(f: File | null) {
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
    else setPreview(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return toast.error("Please attach a photo of the issue");
    if (description.trim().length < 5) return toast.error("Please describe the issue");

    setSubmitting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) throw new Error("Not signed in");
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${uid}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("complaint-images")
        .upload(path, file, { contentType: file.type });
      if (upErr) throw new Error(upErr.message);

      const res = await submit({
        data: { storagePath: path, description, location: location || undefined },
      });
      toast.success(`Routed to ${res.analysis.department}`);
      navigate({ to: "/complaints/$id", params: { id: (res.complaint as any).id } });
    } catch (err: any) {
      toast.error(err?.message ?? "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-bold">Report an issue</h1>
      <p className="text-muted-foreground mt-1">
        Attach a photo and a short description. AI handles categorization and routing.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 glass-panel rounded-2xl p-6 space-y-6">
        <div>
          <Label>Photo of the issue</Label>
          <label className="mt-2 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-secondary/30 p-6 cursor-pointer hover:border-primary/60 transition">
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-72 rounded-lg" />
            ) : (
              <>
                <div className="h-12 w-12 grid place-items-center rounded-xl bg-gradient-primary shadow-glow-cyan">
                  <Upload className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium">Tap to upload a photo</div>
                  <div className="text-xs text-muted-foreground">JPG or PNG</div>
                </div>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <div>
          <Label htmlFor="desc">Describe the issue</Label>
          <Textarea
            id="desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Large pothole near the school gate causing bike accidents"
            maxLength={1000}
          />
        </div>

        <div>
          <Label htmlFor="loc">Location (optional)</Label>
          <Input
            id="loc"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Street, landmark, or area"
            maxLength={200}
          />
        </div>

        <Button
          type="submit"
          disabled={submitting}
          size="lg"
          className="w-full bg-gradient-primary text-primary-foreground shadow-glow-cyan"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> AI analyzing…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Analyze & submit
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
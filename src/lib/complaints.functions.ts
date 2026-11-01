import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { generateText, Output, NoObjectGeneratedError } from "ai";

const DEPARTMENTS = [
  "Roads Department",
  "Sanitation Department",
  "Water Supply Department",
  "Electricity Department",
  "Drainage Department",
  "Public Works Department",
  "Municipality",
] as const;

const AnalysisSchema = z.object({
  category: z.string().describe("Short category like 'Pothole', 'Garbage', 'Water Leakage', 'Streetlight Failure', 'Road Damage', 'Drainage Blockage', 'Other'"),
  department: z.enum(DEPARTMENTS),
  priority: z.enum(["low", "medium", "high", "critical"]),
  summary: z.string().describe("One-sentence issue summary (max 140 chars)"),
  confidence: z.number().min(0).max(1),
});

export type ComplaintAnalysis = z.infer<typeof AnalysisSchema>;

const AnalyzeInput = z.object({
  storagePath: z.string().min(1),
  description: z.string().min(1).max(1000),
  location: z.string().max(200).optional(),
  reporterName: z.string().trim().min(1).max(100),
  reporterPhone: z
    .string()
    .trim()
    .max(20)
    .regex(/^\+?[0-9\s\-()]{7,20}$/, "Enter a valid phone number"),
  reporterAddress: z.string().trim().min(1).max(300),
});

async function writeAudit(
  supabase: any,
  actorId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  details: Record<string, unknown> = {},
) {
  try {
    await supabase.from("audit_logs").insert({
      actor_id: actorId,
      action,
      target_type: targetType,
      target_id: targetId,
      details,
    });
  } catch {
    // Audit failures must not break primary actions
  }
}

async function signImage(supabase: any, storagePath: string) {
  const { data, error } = await supabase.storage
    .from("complaint-images")
    .createSignedUrl(storagePath, 60 * 10);
  if (error || !data?.signedUrl) throw new Error("Could not read uploaded image");
  return data.signedUrl;
}

export const analyzeAndCreateComplaint = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => AnalyzeInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("AI is not configured");

    // Reporters must have verified their email before submitting
    const { data: profile } = await supabase
      .from("profiles")
      .select("verified_at")
      .eq("id", userId)
      .maybeSingle();
    if (!profile?.verified_at) throw new Error("Verify your email before submitting a report");


    const signedUrl = await signImage(supabase, data.storagePath);

    const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
    const gateway = createLovableAiGatewayProvider(apiKey);
    const model = gateway("google/gemini-2.5-flash");

    let analysis: ComplaintAnalysis;
    try {
      const { output } = await generateText({
        model,
        output: Output.object({ schema: AnalysisSchema }),
        system:
          "You are VisionForge, an AI civic-complaint classifier. Look at the image and description and return strict JSON. Choose the single most appropriate department. Priority: 'critical' for danger to life (exposed wires, sinkholes, flooding), 'high' for major disruption, 'medium' for typical civic issues, 'low' for cosmetic.",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: `Description: ${data.description}\nLocation: ${data.location ?? "unspecified"}` },
              { type: "image", image: new URL(signedUrl) },
            ] as any,
          },
        ],
      });
      analysis = output as ComplaintAnalysis;
    } catch (err) {
      if (NoObjectGeneratedError.isInstance(err)) {
        analysis = {
          category: "Other",
          department: "Municipality",
          priority: "medium",
          summary: data.description.slice(0, 140),
          confidence: 0.3,
        };
      } else {
        throw err;
      }
    }

    const publicPath = data.storagePath;
    // Keep the reporter's profile in sync, then snapshot it onto the complaint
    const { error: profileErr } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          name: data.reporterName,
          phone: data.reporterPhone,
          address: data.reporterAddress,
        },
        { onConflict: "id" },
      );
    if (profileErr) throw new Error(profileErr.message);

    const { data: row, error } = await supabase
      .from("complaints")
      .insert({
        user_id: userId,
        image_url: publicPath,
        description: data.description,
        category: analysis.category,
        department: analysis.department,
        priority: analysis.priority,
        status: "pending",
        location: data.location ?? null,
        reporter_name: data.reporterName,
        reporter_phone: data.reporterPhone,
        reporter_address: data.reporterAddress,
        ai_analysis: analysis as any,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await writeAudit(supabase, userId, "complaint.image_uploaded", "complaint", (row as any)?.id ?? null, {
      storagePath: publicPath,
      category: analysis.category,
      department: analysis.department,
      priority: analysis.priority,
      reporter_name: data.reporterName,
      reporter_phone: data.reporterPhone,
      reporter_address: data.reporterAddress,
    });
    return { complaint: row, analysis };
  });

export const listMyComplaints = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("complaints")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getComplaint = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("complaints")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("Not found");
    const { data: signed } = await context.supabase.storage
      .from("complaint-images")
      .createSignedUrl(row.image_url, 60 * 60);
    return { complaint: row, signedImageUrl: signed?.signedUrl ?? null };
  });

export const listAllComplaints = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        status: z.string().optional(),
        department: z.string().optional(),
        priority: z.string().optional(),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    const { data: roleRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    const isAdmin = !!roleRow;
    if (!isAdmin) throw new Error("Forbidden");
    let q = context.supabase.from("complaints").select("*").order("created_at", { ascending: false });
    if (data.status) q = q.eq("status", data.status as any);
    if (data.department) q = q.eq("department", data.department);
    if (data.priority) q = q.eq("priority", data.priority as any);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const updateComplaintStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum([
          "pending",
          "under_review",
          "assigned",
          "in_progress",
          "resolved",
          "closed",
        ]),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: roleRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    const isAdmin = !!roleRow;
    if (!isAdmin) throw new Error("Forbidden");
    const { data: prev } = await context.supabase
      .from("complaints")
      .select("status")
      .eq("id", data.id)
      .maybeSingle();
    const { error } = await context.supabase
      .from("complaints")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    await writeAudit(context.supabase, context.userId, "complaint.status_changed", "complaint", data.id, {
      from: prev?.status ?? null,
      to: data.status,
    });
    return { ok: true };
  });

export const getMyRoles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: roleRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    return { isAdmin: !!roleRow, userId: context.userId };
  });

export const signComplaintImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ path: z.string() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: signed, error } = await context.supabase.storage
      .from("complaint-images")
      .createSignedUrl(data.path, 60 * 30);
    if (error) throw new Error(error.message);
    return { url: signed?.signedUrl ?? null };
  });

export const deleteComplaintImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z.object({ complaintId: z.string().uuid(), path: z.string().min(1) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error: rmErr } = await context.supabase.storage
      .from("complaint-images")
      .remove([data.path]);
    if (rmErr) throw new Error(rmErr.message);
    await writeAudit(
      context.supabase,
      context.userId,
      "complaint.image_deleted",
      "complaint",
      data.complaintId,
      { storagePath: data.path },
    );
    return { ok: true };
  });

export const listAuditLogs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        action: z.string().optional(),
        targetId: z.string().optional(),
        limit: z.number().int().min(1).max(200).optional(),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    const { data: roleRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) throw new Error("Forbidden");
    let q = context.supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(data.limit ?? 100);
    if (data.action) q = q.eq("action", data.action);
    if (data.targetId) q = q.eq("target_id", data.targetId);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });
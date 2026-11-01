import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_SECONDS = 45;
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";

function b64urlEmail(to: string, subject: string, body: string): string {
  const msg = [
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    body,
  ].join("\r\n");
  return btoa(msg).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hashCode(email: string, code: string): Promise<string> {
  const data = new TextEncoder().encode(`vf-otp-v1:${email.toLowerCase()}:${code}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateCode(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(100000 + (buf[0] % 900000));
}

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: userData } = await context.supabase.auth.getUser();
    const { data: profile, error } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return { profile: profile ?? null, email: userData.user?.email ?? null };
  });

export const sendVerificationOtp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: userData } = await context.supabase.auth.getUser();
    const email = userData.user?.email;
    if (!email) throw new Error("No email on your account");

    // Resend cooldown: one request per 45s
    const { data: latest } = await context.supabase
      .from("verification_codes")
      .select("created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(1);
    if (latest?.[0]) {
      const age = (Date.now() - new Date(latest[0].created_at).getTime()) / 1000;
      if (age < RESEND_COOLDOWN_SECONDS) {
        throw new Error(`Please wait ${Math.ceil(RESEND_COOLDOWN_SECONDS - age)}s before requesting a new code`);
      }
    }

    const code = generateCode();
    const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000).toISOString();
    const { error: insErr } = await context.supabase.from("verification_codes").insert({
      user_id: context.userId,
      email: email.toLowerCase(),
      code_hash: await hashCode(email, code),
      expires_at: expiresAt,
    });
    if (insErr) throw new Error(insErr.message);

    const raw = b64urlEmail(
      email,
      "VisionForge verification code",
      `Your VisionForge verification code is ${code}.\n\nIt is valid for ${OTP_TTL_MINUTES} minutes. If you did not request it, you can ignore this email.`,
    );
    const apiKey = process.env.LOVABLE_API_KEY;
    const connKey = process.env.GOOGLE_MAIL_API_KEY;
    if (!apiKey || !connKey) throw new Error("Email sending is not configured");
    const res = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "X-Connection-Api-Key": connKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    });
    if (!res.ok) {
      const errorBody = await res.text();
      console.error(`Gmail send failed [${res.status}]: ${errorBody}`);
      throw new Error(`Could not send the verification email [${res.status}]`);
    }
    return { sent: true, email };
  });

export const verifyOtp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ code: z.string().trim().regex(/^\d{6}$/) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows } = await context.supabase
      .from("verification_codes")
      .select("*")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(1);
    const row = rows?.[0];
    if (!row) throw new Error("Request a code first");
    if (new Date(row.expires_at).getTime() < Date.now()) throw new Error("Code expired — request a new one");
    if (row.attempts >= MAX_ATTEMPTS) throw new Error("Too many attempts — request a new code");

    const { data: userData } = await context.supabase.auth.getUser();
    const email = userData.user?.email ?? row.email;
    const match = (await hashCode(email, data.code)) === row.code_hash;
    if (!match) {
      await context.supabase
        .from("verification_codes")
        .update({ attempts: row.attempts + 1 })
        .eq("id", row.id);
      throw new Error("Incorrect code");
    }

    await context.supabase.from("verification_codes").delete().eq("user_id", context.userId);
    const now = new Date().toISOString();
    const { data: existing } = await context.supabase
      .from("profiles")
      .select("id")
      .eq("id", context.userId)
      .maybeSingle();
    if (existing) {
      const { error } = await context.supabase.from("profiles").update({ verified_at: now }).eq("id", context.userId);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await context.supabase.from("profiles").insert({ id: context.userId, verified_at: now });
      if (error) throw new Error(error.message);
    }
    return { verified: true };
  });

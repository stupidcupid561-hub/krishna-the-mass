import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { analyzeAndCreateComplaint } from "@/lib/complaints.functions";
import { getMyProfile, sendVerificationOtp, verifyOtp } from "@/lib/verification.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Upload, Sparkles, Loader2, BadgeCheck, MailCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/report")({
  head: () => ({ meta: [{ title: "Report an issue — VisionForge" }] }),
  component: Report,
});

function Report() {
  const navigate = useNavigate();
  const submit = useServerFn(analyzeAndCreateComplaint);
  const getProfileFn = useServerFn(getMyProfile);
  const sendOtpFn = useServerFn(sendVerificationOtp);
  const verifyFn = useServerFn(verifyOtp);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [verified, setVerified] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await getProfileFn();
        if (res.profile) {
          if (res.profile.name) setName(res.profile.name);
          if (res.profile.phone) setPhone(res.profile.phone);
          if (res.profile.address) setAddress(res.profile.address);
          setVerified(!!res.profile.verified_at);
        }
        setEmail(res.email ?? "");
      } finally {
        setProfileLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function requestOtp() {
    setSendingOtp(true);
    try {
      await sendOtpFn();
      setOtpSent(true);
      toast.success(`Verification code sent to ${email}`);
    } catch (err: any) {
      toast.error(err?.message ?? "Could not send code");
    } finally {
      setSendingOtp(false);
    }
  }

  async function confirmOtp() {
    setVerifyingOtp(true);
    try {
      await verifyFn({ data: { code: otp.trim() } });
      setVerified(true);
      setOtp("");
      toast.success("Email verified");
    } catch (err: any) {
      toast.error(err?.message ?? "Verification failed");
    } finally {
      setVerifyingOtp(false);
    }
  }

  function onFile(f: File | null) {
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
    else setPreview(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!verified) return toast.error("Verify your email first");
    if (!file) return toast.error("Please attach a photo of the issue");
    if (description.trim().length < 5) return toast.error("Please describe the issue");
    if (!name.trim()) return toast.error("Please enter your name");
    if (!phone.trim()) return toast.error("Please enter your phone number");
    if (!address.trim()) return toast.error("Please enter your address");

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
        data: {
          storagePath: path,
          description,
          location: location || undefined,
          reporterName: name.trim(),
          reporterPhone: phone.trim(),
          reporterAddress: address.trim(),
        },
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
        Verify your email, add your details, then attach a photo — AI handles categorization and routing.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 glass-panel rounded-2xl p-6 space-y-6">
        {/* Reporter profile */}
        <div className="rounded-xl border border-border bg-secondary/30 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">Your details</h3>
            {verified ? (
              <span className="inline-flex items-center gap-1 text-xs text-primary font-medium">
                <BadgeCheck className="h-4 w-4" /> Email verified
              </span>
            ) : (
              <span className="text-xs text-destructive font-medium">Email not verified</span>
            )}
          </div>

          <div>
            <Label htmlFor="rp-email">Email</Label>
            <div className="mt-2 flex gap-2">
              <Input id="rp-email" type="email" value={email} disabled readOnly />
              {verified ? (
                <span className="inline-flex items-center gap-1.5 px-3 text-sm text-primary whitespace-nowrap">
                  <MailCheck className="h-4 w-4" /> Verified
                </span>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  disabled={sendingOtp || profileLoading}
                  onClick={requestOtp}
                  className="whitespace-nowrap"
                >
                  {sendingOtp ? <Loader2 className="h-4 w-4 animate-spin" /> : otpSent ? "Resend code" : "Verify email"}
                </Button>
              )}
            </div>
          </div>

          {otpSent && !verified && (
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Label htmlFor="rp-otp">6-digit code sent to {email}</Label>
                <Input
                  id="rp-otp"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="mt-2 tracking-widest text-center text-lg"
                />
              </div>
              <Button
                type="button"
                disabled={verifyingOtp || otp.length !== 6}
                onClick={confirmOtp}
                className="bg-gradient-primary text-primary-foreground shadow-glow-cyan"
              >
                {verifyingOtp ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm"}
              </Button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="rp-name">Full name</Label>
              <Input
                id="rp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                maxLength={100}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="rp-phone">Phone number</Label>
              <Input
                id="rp-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                maxLength={20}
                className="mt-2"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="rp-address">Address</Label>
            <Input
              id="rp-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / street, area, city"
              maxLength={300}
              className="mt-2"
            />
          </div>
        </div>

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
          disabled={submitting || !verified}
          size="lg"
          className="w-full bg-gradient-primary text-primary-foreground shadow-glow-cyan"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> AI analyzing…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Analyze &amp; submit
            </>
          )}
        </Button>
        {!verified && (
          <p className="text-xs text-muted-foreground text-center -mt-2">
            Verify your email above to enable submission.
          </p>
        )}
      </form>
    </div>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Sparkles, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — VisionForge" },
      { name: "description", content: "Sign in or create an account to report civic issues with VisionForge." },
      { property: "og:title", content: "Sign in — VisionForge" },
      { property: "og:description", content: "Sign in or create an account to report civic issues." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function destination(): Promise<"/admin" | "/dashboard"> {
    const { data: session } = await supabase.auth.getSession();
    const userId = session.session?.user.id;
    if (!userId) return "/dashboard";
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    return data ? "/admin" : "/dashboard";
  }

  useEffect(() => {
    (async () => {
      const to = await destination();
      const { data: session } = await supabase.auth.getSession();
      if (session.session) navigate({ to, replace: true });
    })();
  }, [navigate]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back");
    navigate({ to: await destination(), replace: true });
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { name },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created");
    navigate({ to: await destination(), replace: true });
  }

  async function google() {
    const res = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (res.error) return toast.error((res.error as Error).message);
    if (res.redirected) return;
    navigate({ to: await destination(), replace: true });
  }

  return (
    <div className="min-h-screen relative">
      <div className="absolute inset-0 bg-hero-glow" aria-hidden />
      <div className="absolute inset-0 grid-bg opacity-20" aria-hidden />
      <div className="relative min-h-screen flex flex-col">
        <div className="p-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </div>
        <div className="flex-1 grid place-items-center px-6 pb-16">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <div className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-gradient-primary shadow-glow-cyan">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <h1 className="mt-4 text-3xl font-bold">Welcome to VisionForge</h1>
              <p className="mt-2 text-sm text-muted-foreground">Sign in to report and track civic issues.</p>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <Tabs defaultValue="signin">
                <TabsList className="grid grid-cols-2 w-full mb-6">
                  <TabsTrigger value="signin">Sign in</TabsTrigger>
                  <TabsTrigger value="signup">Sign up</TabsTrigger>
                </TabsList>
                <TabsContent value="signin">
                  <form onSubmit={signIn} className="space-y-4">
                    <div>
                      <Label htmlFor="in-email">Email</Label>
                      <Input id="in-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div>
                      <Label htmlFor="in-pw">Password</Label>
                      <Input id="in-pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <Button disabled={loading} type="submit" className="w-full bg-gradient-primary text-primary-foreground shadow-glow-cyan">
                      {loading ? "Signing in…" : "Sign in"}
                    </Button>
                  </form>
                </TabsContent>
                <TabsContent value="signup">
                  <form onSubmit={signUp} className="space-y-4">
                    <div>
                      <Label htmlFor="up-name">Full name</Label>
                      <Input id="up-name" required value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                      <Label htmlFor="up-email">Email</Label>
                      <Input id="up-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div>
                      <Label htmlFor="up-pw">Password</Label>
                      <Input id="up-pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <Button disabled={loading} type="submit" className="w-full bg-gradient-primary text-primary-foreground shadow-glow-cyan">
                      {loading ? "Creating account…" : "Create account"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>

              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground uppercase tracking-wide">or</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <Button variant="outline" className="w-full" onClick={google}>
                Continue with Google
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
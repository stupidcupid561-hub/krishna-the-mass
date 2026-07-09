import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import {
  Sparkles,
  Camera,
  Cpu,
  Building2,
  Route as RouteIcon,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  Zap,
  MapPin,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <Navbar />
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-glow" aria-hidden />
        <div className="absolute inset-0 grid-bg opacity-30" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-6 pt-24 pb-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs text-primary">
              <Zap className="h-3 w-3" /> AI-powered civic complaint routing
            </div>
            <h1 className="mt-6 text-5xl md:text-7xl font-bold tracking-tight">
              Report the city.<br />
              <span className="text-gradient">Let AI handle the rest.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto">
              Snap a photo, add a line of context. VisionForge classifies the issue, sets priority,
              and routes it to the right department — no forms, no guesswork.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="bg-gradient-primary text-primary-foreground shadow-glow-cyan h-12 px-6">
                <Link to="/auth">
                  Report an issue <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-6">
                <Link to="/auth">Admin dashboard</Link>
              </Button>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-4 max-w-2xl mx-auto">
              {[
                { k: "7", v: "Departments" },
                { k: "<5s", v: "AI Triage" },
                { k: "24/7", v: "Availability" },
              ].map((s) => (
                <div key={s.v} className="glass-panel rounded-2xl p-4">
                  <div className="text-3xl font-display font-bold text-gradient">{s.k}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative mx-auto max-w-7xl px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold">How VisionForge works</h2>
          <p className="text-muted-foreground mt-3">Three steps between spotting an issue and it being on the right desk.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Camera, title: "Capture", desc: "Snap a photo of the issue and add a short description. No department picker required." },
            { icon: Cpu, title: "AI Analyzes", desc: "Gemini vision identifies the issue type, urgency, and best-fit department in seconds." },
            { icon: Building2, title: "Routed & Tracked", desc: "Complaint hits the right department. You track status from pending to resolved." },
          ].map((f, i) => (
            <div key={f.title} className="glass-panel rounded-2xl p-6 relative group hover:shadow-glow-cyan transition-shadow">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-primary shadow-glow-cyan">
                <f.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="mt-4 text-sm text-primary font-mono">Step 0{i + 1}</div>
              <h3 className="mt-1 text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="relative mx-auto max-w-7xl px-6 py-24">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-panel rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
            <RouteIcon className="h-8 w-8 text-accent" />
            <h3 className="mt-4 text-2xl font-semibold">Smart Routing</h3>
            <p className="mt-2 text-muted-foreground">
              Roads, Sanitation, Water, Electricity, Drainage, Public Works, Municipality — every complaint reaches the correct desk automatically.
            </p>
          </div>
          <div className="glass-panel rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
            <BarChart3 className="h-8 w-8 text-primary" />
            <h3 className="mt-4 text-2xl font-semibold">Priority Detection</h3>
            <p className="mt-2 text-muted-foreground">
              Critical hazards (exposed wires, sinkholes, flooding) jump the queue automatically. Cosmetic issues stay orderly.
            </p>
          </div>
          <div className="glass-panel rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
            <ShieldCheck className="h-8 w-8 text-primary" />
            <h3 className="mt-4 text-2xl font-semibold">Secure by design</h3>
            <p className="mt-2 text-muted-foreground">
              Row-level access rules make sure citizens see their own complaints; admins see the queue. Nothing more, nothing less.
            </p>
          </div>
          <div className="glass-panel rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
            <MapPin className="h-8 w-8 text-accent" />
            <h3 className="mt-4 text-2xl font-semibold">Built for smart cities</h3>
            <p className="mt-2 text-muted-foreground">
              Cloud-native, scalable, and ready to plug into geolocation, notifications, and predictive analytics.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-auto max-w-5xl px-6 pb-32">
        <div className="glass-panel rounded-3xl p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-hero-glow opacity-70" aria-hidden />
          <div className="relative">
            <Sparkles className="h-8 w-8 mx-auto text-primary" />
            <h2 className="mt-4 text-3xl md:text-4xl font-bold">Ready to fix your city?</h2>
            <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
              Register once. Report anytime. Let AI make sure the right team sees it.
            </p>
            <Button asChild size="lg" className="mt-8 bg-gradient-primary text-primary-foreground shadow-glow-cyan h-12 px-6">
              <Link to="/auth">
                Create your account <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} VisionForge — AI civic complaint management
      </footer>
    </div>
  );
}

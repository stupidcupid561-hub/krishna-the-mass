import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Sparkles, LogOut, LayoutDashboard, Shield } from "lucide-react";

export function Navbar({ variant = "public" }: { variant?: "public" | "app" }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState<string | null>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setEmail(s?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary shadow-glow-cyan">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">
            Vision<span className="text-gradient">Forge</span>
          </span>
        </Link>

        {variant === "app" && email && (
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/dashboard"
              className={`px-3 py-2 text-sm rounded-md hover:bg-secondary transition ${pathname === "/dashboard" ? "text-primary" : "text-muted-foreground"}`}
            >
              Dashboard
            </Link>
            <Link
              to="/report"
              className={`px-3 py-2 text-sm rounded-md hover:bg-secondary transition ${pathname === "/report" ? "text-primary" : "text-muted-foreground"}`}
            >
              Report Issue
            </Link>
            <Link
              to="/admin"
              className={`px-3 py-2 text-sm rounded-md hover:bg-secondary transition inline-flex items-center gap-1 ${pathname === "/admin" ? "text-primary" : "text-muted-foreground"}`}
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          </nav>
        )}

        <div className="flex items-center gap-2">
          {email ? (
            <>
              {variant === "public" && (
                <Button asChild variant="ghost" size="sm">
                  <Link to="/dashboard">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                </Button>
              )}
              <span className="hidden sm:inline text-xs text-muted-foreground max-w-[160px] truncate">
                {email}
              </span>
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4" /> Sign out
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth">Sign in</Link>
              </Button>
              <Button asChild size="sm" className="bg-gradient-primary text-primary-foreground shadow-glow-cyan">
                <Link to="/auth">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
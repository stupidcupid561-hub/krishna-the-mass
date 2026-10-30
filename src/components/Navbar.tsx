import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Sparkles, LogOut, LayoutDashboard, Shield, ShieldCheck, ScrollText } from "lucide-react";
import { useMyRole, homeForRole } from "@/hooks/useMyRole";

export function Navbar({ variant = "public" }: { variant?: "public" | "app" }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState<string | null>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: role } = useMyRole();
  const isAdmin = !!role?.isAdmin;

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

  const linkCls = (active: boolean) =>
    `px-3 py-2 text-sm rounded-md hover:bg-secondary transition inline-flex items-center gap-1 ${active ? "text-primary" : "text-muted-foreground"}`;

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
            {isAdmin ? (
              <>
                <Link to="/admin" className={linkCls(pathname === "/admin")}>
                  <Shield className="h-3.5 w-3.5" /> Admin
                </Link>
                <Link to="/admin/audit" className={linkCls(pathname === "/admin/audit")}>
                  <ScrollText className="h-3.5 w-3.5" /> Audit log
                </Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className={linkCls(pathname === "/dashboard")}>
                  Dashboard
                </Link>
                <Link to="/report" className={linkCls(pathname === "/report")}>
                  Report Issue
                </Link>
              </>
            )}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {email ? (
            <>
              {isAdmin ? (
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs text-primary">
                  <ShieldCheck className="h-3.5 w-3.5" /> Admin
                </span>
              ) : (
                variant === "public" && (
                  <Button asChild variant="ghost" size="sm">
                    <Link to={homeForRole(false)}>
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                  </Button>
                )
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

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useMyRole() {
  return useQuery({
    queryKey: ["my-role"],
    queryFn: async () => {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user.id;
      if (!userId) return { isAdmin: false, signedIn: false };
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      return { isAdmin: !!data, signedIn: true };
    },
  });
}

/** Home route for the signed-in user: admins go to the admin console, citizens to their dashboard. */
export function homeForRole(isAdmin: boolean): "/admin" | "/dashboard" {
  return isAdmin ? "/admin" : "/dashboard";
}

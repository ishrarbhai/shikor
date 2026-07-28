import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const GET = async (request: NextRequest) => {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("onboarded_at, role")
          .eq("id", user.id)
          .maybeSingle();

        // Route to the right place based on onboarding + role state
        if (!profile?.onboarded_at) {
          return NextResponse.redirect(new URL("/onboarding", url));
        }
        if (profile.role === "guest") {
          return NextResponse.redirect(new URL("/bookings", url));
        }
      }
      return NextResponse.redirect(new URL(next, url));
    }
  }

  return NextResponse.redirect(new URL("/login?error=oauth", url));
};

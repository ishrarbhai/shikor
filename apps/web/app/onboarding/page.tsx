import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "./OnboardingForm";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/onboarding");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  // Already onboarded — route to the right home based on role.
  // Avoids the /dashboard ↔ /onboarding ↔ /dashboard loop.
  if (profile?.onboarded_at) {
    if (profile.role === "guest") redirect("/bookings");
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-xl py-10">
      <h1 className="font-display text-display-sm text-fg">Welcome to Shikor</h1>
      <p className="mb-8 mt-2 text-sm text-muted">
        Tell us a bit about yourself so we can set you up as a guest or host.
      </p>
      <OnboardingForm
        defaultName={
          // Prefer the auth provider's name when the stored one is just an
          // email fallback (e.g. from the signup trigger).
          profile?.full_name && !profile.full_name.includes("@")
            ? profile.full_name
            : (user.user_metadata?.full_name ?? profile?.full_name ?? "")
        }
      />
    </div>
  );
}

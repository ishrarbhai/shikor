import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { EventForm } from "../EventForm";

export default async function NewEventPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: host } = await supabase
    .from("host_profiles")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();
  if (!host) redirect("/onboarding");

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-fade-up">
      <div className="space-y-3">
        <Link
          href="/dashboard/events"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-fg"
        >
          <ArrowLeft size={15} />
          Back to experiences
        </Link>
        <div>
          <h1 className="font-display text-display-sm text-fg">New experience</h1>
          <p className="mt-1.5 text-muted">
            Tell guests what makes your experience special — you can save a draft and finish later.
          </p>
        </div>
      </div>
      <EventForm />
    </div>
  );
}

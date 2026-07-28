import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { EventForm } from "../../EventForm";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: event } = await supabase
    .from("events")
    .select("*, event_availability(*), event_media(id, storage_path, display_order)")
    .eq("id", id)
    .single();
  if (!event) notFound();

  const { data: host } = await supabase
    .from("host_profiles")
    .select("id")
    .eq("profile_id", user.id)
    .single();
  if (!host || host.id !== event.host_id) redirect("/dashboard/events");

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
          <h1 className="font-display text-display-sm text-fg">Edit experience</h1>
          <p className="mt-1.5 text-muted">
            Update the details of “{event.title}” — changes go live when you publish.
          </p>
        </div>
      </div>
      <EventForm event={event} />
    </div>
  );
}

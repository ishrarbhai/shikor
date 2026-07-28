import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BookForm } from "./BookForm";

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/events/${id}/book`);

  const { data: event } = await supabase
    .from("public_events")
    .select("id, title, capacity, price_cents, price_mode")
    .eq("id", id)
    .single();
  if (!event) notFound();

  const { data: availability } = await supabase
    .from("event_availability")
    .select("start_date, end_date, is_open_range")
    .eq("event_id", id)
    .order("start_date")
    .limit(1);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">Book: {event.title}</h1>
      <BookForm event={event} availability={availability?.[0]} />
    </div>
  );
}

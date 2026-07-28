import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/utils";
import { EventMap } from "@/components/EventMap";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/bookings/${ref}`);

  const { data: booking } = await supabase
    .from("bookings")
    .select("*, events(title, region, full_address, lat, lng)")
    .eq("reference", ref)
    .eq("guest_id", user.id)
    .maybeSingle();
  if (!booking) notFound();

  const event = booking.events as unknown as {
    title: string;
    region: string;
    full_address: string;
    lat: number | null;
    lng: number | null;
  };

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("booking_id", booking.id)
    .single();

  return (
    <div className="space-y-6">
      <div className="rounded border border-accent bg-accent/5 p-4">
        <p className="text-xs uppercase tracking-wide text-accent">Booking confirmed</p>
        <h1 className="text-xl font-bold">{event.title}</h1>
        <p className="text-sm text-muted">
          Reference: <span className="font-mono">{booking.reference}</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Dates" value={`${formatDate(booking.start_date)} — ${formatDate(booking.end_date)}`} />
        <Stat label="Guests" value={String(booking.guests)} />
        <Stat label="Total" value={formatPrice(booking.total_cents)} />
        <Stat label="Status" value={booking.status} />
      </div>

      <section className="space-y-2 rounded border border-border p-4">
        <h2 className="text-lg font-semibold">📍 Full address (unlocked)</h2>
        <p className="text-sm">{event.full_address}</p>
        <EventMap
          region={event.region}
          fullAddress={event.full_address}
          lat={event.lat}
          lng={event.lng}
        />
      </section>

      <section className="rounded border border-border p-4">
        <h2 className="mb-2 text-lg font-semibold">Contact your host</h2>
        <p className="mb-3 text-sm text-muted">
          For your safety, all communication happens in-app. The host&apos;s phone and email are
          never shared.
        </p>
        {conversation && (
          <Link
            href={`/messages/${conversation.id}`}
            className="inline-block rounded bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Open conversation
          </Link>
        )}
      </section>
    </div>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded border border-border p-3">
    <p className="text-xs text-muted">{label}</p>
    <p className="font-semibold">{value}</p>
  </div>
);

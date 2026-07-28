import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { categoryLabel, formatPrice, formatDate } from "@/lib/utils";
import { EventMap } from "@/components/EventMap";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: event } = await supabase
    .from("public_events")
    .select(
      "id, host_id, title, description, category, region, target_group, capacity, price_cents, price_mode, provided_items, bring_items",
    )
    .eq("id", id)
    .single();
  if (!event) notFound();

  const { data: availability } = await supabase
    .from("event_availability")
    .select("start_date, end_date, is_open_range")
    .eq("event_id", id)
    .order("start_date");

  const { data: allMedia } = await supabase
    .from("event_media")
    .select("id, storage_path")
    .eq("event_id", id)
    .order("display_order");
  // Skip legacy Supabase-storage rows (bare paths, not URLs).
  const media = allMedia?.filter((m) => m.storage_path.startsWith("http"));

  const { data: host } = await supabase
    .from("host_profiles")
    .select("bio, profile_id, profiles!host_profiles_profile_id_fkey(full_name)")
    .eq("id", event.host_id)
    .single();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let confirmed = false;
  if (user) {
    const { data } = await supabase
      .from("bookings")
      .select("id")
      .eq("event_id", id)
      .eq("guest_id", user.id)
      .eq("status", "confirmed")
      .limit(1);
    confirmed = (data?.length ?? 0) > 0;
  }

  // Pass only region to map unless confirmed (server-side gating).
  const mapLat = confirmed ? await getField(id, "lat") : null;
  const mapLng = confirmed ? await getField(id, "lng") : null;
  const fullAddress = confirmed ? await getField(id, "full_address") : null;

  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted">
          <span>{categoryLabel(event.category)}</span>
          <span>•</span>
          <span>{event.target_group}</span>
        </div>
        <h1 className="text-3xl font-bold">{event.title}</h1>
        <p className="text-sm text-muted">📍 {event.region} (full address revealed after booking)</p>
      </header>

      {media && media.length > 0 ? (
        <div
          className={`grid gap-2 overflow-hidden rounded-xl ${
            media.length > 1 ? "md:grid-cols-[2fr_1fr]" : ""
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={media[0].storage_path}
            alt={event.title}
            className="aspect-video h-full w-full object-cover"
          />
          {media.length > 1 && (
            <div className="hidden grid-rows-2 gap-2 md:grid">
              {media.slice(1, 3).map((m) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={m.id}
                  src={m.storage_path}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="aspect-video rounded-xl bg-muted" />
      )}

      <section className="grid gap-8 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <div>
            <h2 className="mb-2 text-lg font-semibold">About this experience</h2>
            <p className="whitespace-pre-line text-sm">{event.description}</p>
          </div>

          <div>
            <h2 className="mb-2 text-lg font-semibold">Availability</h2>
            <ul className="space-y-1 text-sm">
              {availability?.map((a) => (
                <li key={a.start_date}>
                  {a.is_open_range
                    ? `Open from ${formatDate(a.start_date)} — ${formatDate(a.end_date)}`
                    : `${formatDate(a.start_date)} — ${formatDate(a.end_date)}`}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ListBlock title="What's provided" items={event.provided_items} />
            <ListBlock title="What to bring" items={event.bring_items} />
          </div>

          <div>
            <h2 className="mb-2 text-lg font-semibold">Your host</h2>
            <div className="rounded border border-border p-4">
              <p className="font-medium">
                {(host?.profiles as unknown as { full_name: string } | null)?.full_name ?? "Host"}
              </p>
              <p className="mt-1 text-sm text-muted">{host?.bio ?? "—"}</p>
              <p className="mt-2 text-xs text-muted">
                Phone & email are shared only after a confirmed booking, via in-app messages.
              </p>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded border border-border p-4">
            <div className="mb-2 text-2xl font-bold">
              {formatPrice(event.price_cents)}
              <span className="text-sm font-normal text-muted">
                {event.price_mode === "per_person" ? " / person" : " / group"}
              </span>
            </div>
            <p className="mb-4 text-xs text-muted">Up to {event.capacity} guests</p>
            {user ? (
              <Link
                href={`/events/${event.id}/book`}
                className="block w-full rounded bg-accent py-2 text-center text-sm font-medium text-white hover:opacity-90"
              >
                Book
              </Link>
            ) : (
              <Link
                href={`/login?next=/events/${event.id}`}
                className="block w-full rounded bg-accent py-2 text-center text-sm font-medium text-white hover:opacity-90"
              >
                Sign in to book
              </Link>
            )}
          </div>

          <div className="rounded border border-border p-4">
            <h3 className="mb-2 text-sm font-semibold">Location</h3>
            <EventMap
              region={event.region}
              fullAddress={fullAddress}
              lat={mapLat}
              lng={mapLng}
            />
          </div>
        </aside>
      </section>
    </article>
  );
};

const ListBlock = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <h3 className="mb-2 text-sm font-semibold">{title}</h3>
    {items.length > 0 ? (
      <ul className="list-inside list-disc text-sm">
        {items.map((i) => <li key={i}>{i}</li>)}
      </ul>
    ) : (
      <p className="text-sm text-muted">—</p>
    )}
  </div>
);

// Helper: read private fields via service client (RLS bypassed for legitimately confirmed bookings).
const getField = async <T extends "lat" | "lng" | "full_address">(
  eventId: string,
  field: T,
): Promise<T extends "lat" | "lng" ? number | null : string | null> => {
  const { createServiceClient } = await import("@/lib/supabase/server");
  const svc = createServiceClient();
  const { data } = await svc.from("events").select(field).eq("id", eventId).single();
  const v = (data as Record<string, unknown> | null)?.[field];
  if (field === "full_address") return (typeof v === "string" ? v : null) as never;
  return (typeof v === "number" ? v : null) as never;
};

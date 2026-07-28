import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/utils";

export default async function MyBookingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, reference, start_date, end_date, guests, total_cents, status, events(title)")
    .eq("guest_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My trips</h1>
      <div className="space-y-2">
        {bookings?.map((b) => (
          <Link
            key={b.id}
            href={`/bookings/${b.reference}`}
            className="block rounded border border-border p-3 text-sm hover:bg-muted"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{(b.events as unknown as { title: string })?.title}</span>
              <span className="text-xs uppercase text-muted">{b.status}</span>
            </div>
            <p className="text-xs text-muted">
              {formatDate(b.start_date)} — {formatDate(b.end_date)} • {b.guests} guest
              {b.guests > 1 ? "s" : ""} • {formatPrice(b.total_cents)}
            </p>
            <p className="mt-1 text-xs text-muted">
              Reference: <span className="font-mono">{b.reference}</span>
            </p>
          </Link>
        ))}
        {bookings?.length === 0 && <p className="text-sm text-muted">No bookings yet.</p>}
      </div>
    </div>
  );
}

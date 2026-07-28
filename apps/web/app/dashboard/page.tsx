import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  // Not onboarded at all → send to onboarding
  if (!profile?.onboarded_at) redirect("/onboarding");

  // Guest-only user → redirect to bookings (their home)
  if (profile.role === "guest") redirect("/bookings");

  // Host/both: check host_profiles (may be missing if user previously
  // onboarded as guest and later switched roles)
  const { data: host } = await supabase
    .from("host_profiles")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();

  // No host_profiles row → create one on the fly, don't redirect (avoids loop)
  let hostId = host?.id;
  if (!hostId) {
    const { data: created } = await supabase
      .from("host_profiles")
      .insert({ profile_id: user.id })
      .select("id")
      .single();
    hostId = created?.id;
  }
  if (!hostId) {
    // Truly stuck — render a recovery UI instead of looping
    return (
      <div className="mx-auto max-w-md py-16">
        <div className="card-padded space-y-4 text-center">
          <h1 className="font-display text-display-sm text-fg">
            Almost ready to host
          </h1>
          <p className="text-sm text-muted">
            We couldn&apos;t create your host profile automatically. Please contact support.
          </p>
          <Link href="/onboarding" className="btn-secondary btn-md">
            Re-run onboarding
          </Link>
        </div>
      </div>
    );
  }

  const { data: events } = await supabase
    .from("events")
    .select("id, title, status")
    .eq("host_id", hostId);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, total_cents, status, start_date, events!inner(host_id)")
    .eq("events.host_id", hostId)
    .order("created_at", { ascending: false });

  const { data: ledger } = await supabase
    .from("wallet_ledger")
    .select("amount_cents, entry_type, payout_status")
    .eq("host_id", hostId);

  const totalEarnings =
    ledger
      ?.filter((l) => l.entry_type === "credit")
      .reduce((s, l) => s + l.amount_cents, 0) ?? 0;
  const pendingPayout =
    ledger
      ?.filter((l) => l.entry_type === "credit" && l.payout_status === "pending")
      .reduce((s, l) => s + l.amount_cents, 0) ?? 0;

  const upcoming = (bookings ?? []).filter((b) => new Date(b.start_date) >= new Date());

  return (
    <div className="space-y-8">
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-display-sm text-fg">Host dashboard</h1>
        <Link
          href="/dashboard/events/new"
          className="btn-primary btn-sm"
        >
          + New experience
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total earnings" value={formatPrice(totalEarnings)} />
        <Stat label="Pending payout" value={formatPrice(pendingPayout)} />
        <Stat label="Upcoming bookings" value={String(upcoming.length)} />
      </div>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Your experiences</h2>
          <Link href="/dashboard/events" className="text-sm text-accent hover:underline">
            Manage all →
          </Link>
        </div>
        <div className="space-y-2">
          {(events ?? []).map((e) => (
            <div key={e.id} className="flex items-center justify-between rounded border border-border bg-surface-raised p-3 text-sm">
              <span>{e.title}</span>
              <span className="badge-neutral">{e.status}</span>
            </div>
          ))}
          {events?.length === 0 && (
            <p className="text-sm text-muted">No experiences yet. Create one to get started.</p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Recent bookings</h2>
          <Link href="/dashboard/bookings" className="text-sm text-accent hover:underline">
            View all →
          </Link>
        </div>
        <div className="space-y-2">
          {(bookings ?? []).slice(0, 5).map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded border border-border bg-surface-raised p-3 text-sm">
              <span>{formatPrice(b.total_cents)}</span>
              <span className="badge-neutral">{b.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <Link
          href="/dashboard/wallet"
          className="btn-outline btn-md"
        >
          Open wallet ledger →
        </Link>
      </section>
    </div>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="card-padded">
    <p className="text-xs text-muted">{label}</p>
    <p className="mt-1 font-display text-display-sm text-fg">{value}</p>
  </div>
);

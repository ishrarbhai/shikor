import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";
import { setEventStatus } from "@/lib/actions/event";

export default async function HostEventsPage() {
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

  const { data: events } = await supabase
    .from("events")
    .select("id, title, category, region, price_cents, price_mode, status")
    .eq("host_id", host.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Your experiences</h1>
        <Link
          href="/dashboard/events/new"
          className="rounded bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
        >
          + New
        </Link>
      </div>

      <div className="space-y-2">
        {events?.map((e) => (
          <div key={e.id} className="flex items-center justify-between rounded border border-border p-3 text-sm">
            <div>
              <p className="font-medium">{e.title}</p>
              <p className="text-xs text-muted">
                {e.category} • {e.region} • {formatPrice(e.price_cents)}
                {e.price_mode === "per_person" ? " / person" : " / group"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase text-muted">{e.status}</span>
              <Link href={`/dashboard/events/${e.id}/edit`} className="text-xs text-accent hover:underline">
                Edit
              </Link>
              <form action={async () => {
                "use server";
                await setEventStatus(e.id, e.status === "published" ? "unpublished" : "published");
              }}>
                <button type="submit" className="text-xs text-muted hover:text-fg">
                  {e.status === "published" ? "Unpublish" : "Publish"}
                </button>
              </form>
            </div>
          </div>
        ))}
        {events?.length === 0 && (
          <p className="text-sm text-muted">No experiences yet.</p>
        )}
      </div>
    </div>
  );
}

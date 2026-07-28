import Link from "next/link";
import { cookies } from "next/headers";
import { Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, TARGET_GROUPS } from "@/lib/types";
import { categoryLabel, formatPrice } from "@/lib/utils";
import { DiscoverFilters } from "./DiscoverFilters";
import { PreferenceQuiz } from "./PreferenceQuiz";
import { RetakeQuizButton } from "./RetakeQuizButton";
import type { GuestPreferences } from "@/lib/actions/preferences";

type SearchParams = {
  category?: string;
  region?: string;
  priceMax?: string;
  targetGroup?: string;
};

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  // Guest preference quiz — answers live in a 24h cookie; when it expires
  // the quiz shows again.
  const cookieStore = await cookies();
  let prefs: GuestPreferences | null = null;
  try {
    const raw = cookieStore.get("shikor_prefs")?.value;
    if (raw) prefs = JSON.parse(raw) as GuestPreferences;
  } catch {
    prefs = null;
  }
  const personalized =
    !!prefs &&
    !prefs.skipped &&
    (prefs.categories.length > 0 || prefs.targetGroup != null || prefs.maxPriceCents != null);

  let query = supabase
    .from("public_events")
    .select("id, title, description, category, region, target_group, capacity, price_cents, price_mode")
    .order("created_at", { ascending: false });

  if (params.category) query = query.eq("category", params.category);
  if (params.region) query = query.ilike("region", `%${params.region}%`);
  if (params.targetGroup) query = query.eq("target_group", params.targetGroup);
  if (params.priceMax) query = query.lte("price_cents", Number(params.priceMax));

  const { data: fetched } = await query;

  // Rank by quiz answers: category match counts most, then travel group,
  // then budget fit. Ties keep the newest-first order from the query.
  const score = (e: { category: string; target_group: string; price_cents: number }) => {
    if (!personalized || !prefs) return 0;
    let s = 0;
    if (prefs.categories.includes(e.category)) s += 3;
    if (prefs.targetGroup && e.target_group === prefs.targetGroup) s += 2;
    if (prefs.maxPriceCents != null && e.price_cents <= prefs.maxPriceCents) s += 1;
    return s;
  };
  const events = personalized
    ? [...(fetched ?? [])].sort((a, b) => score(b) - score(a))
    : fetched;

  // First photo per event (cover). Fetched separately — public_events is a
  // view, so PostgREST can't embed event_media through it.
  const eventIds = events?.map((e) => e.id) ?? [];
  const coverByEvent = new Map<string, string>();
  if (eventIds.length > 0) {
    const { data: media } = await supabase
      .from("event_media")
      .select("event_id, storage_path, display_order")
      .in("event_id", eventIds)
      .order("display_order");
    for (const m of media ?? []) {
      // Skip legacy Supabase-storage rows (bare paths, not URLs).
      if (!m.storage_path.startsWith("http")) continue;
      if (!coverByEvent.has(m.event_id)) coverByEvent.set(m.event_id, m.storage_path);
    }
  }

  const { data: regions } = await supabase
    .from("public_events")
    .select("region");

  const uniqueRegions = Array.from(new Set(regions?.map((r) => r.region) ?? [])).sort();

  return (
    <div className="space-y-6">
      {!prefs && <PreferenceQuiz />}

      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Discover experiences</h1>
        <p className="text-sm text-muted">{events?.length ?? 0} results</p>
      </div>

      {personalized && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-accent-subtle px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-fg">
            <Sparkles size={15} className="text-accent" />
            Sorted for you based on your answers — your picks refresh every 24 hours.
          </p>
          <RetakeQuizButton />
        </div>
      )}

      <DiscoverFilters
        categories={CATEGORIES as readonly string[]}
        targetGroups={TARGET_GROUPS as readonly string[]}
        regions={uniqueRegions}
        active={params}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((e) => (
          <Link
            key={e.id}
            href={`/events/${e.id}`}
            className="card-hover group overflow-hidden"
          >
            <div className="relative">
              {coverByEvent.has(e.id) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverByEvent.get(e.id)}
                  alt={e.title}
                  className="aspect-video w-full object-cover transition-transform duration-250 ease-out-expo group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex aspect-video w-full items-center justify-center bg-surface text-subtle">
                  <span className="text-xs uppercase tracking-widest">No photo yet</span>
                </div>
              )}
              {score(e) >= 3 && (
                <span className="badge-accent absolute left-2.5 top-2.5 bg-surface-raised/90 backdrop-blur-sm">
                  <Sparkles size={11} />
                  For you
                </span>
              )}
            </div>
            <div className="space-y-2 p-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{categoryLabel(e.category)}</span>
                <span>{e.target_group}</span>
              </div>
              <h3 className="font-semibold group-hover:text-accent">{e.title}</h3>
              <p className="line-clamp-2 text-sm text-muted">{e.description}</p>
              <div className="flex items-center justify-between pt-1 text-sm">
                <span>📍 {e.region}</span>
                <span className="font-semibold">
                  {formatPrice(e.price_cents)}
                  {e.price_mode === "per_person" ? " / person" : " / group"}
                </span>
              </div>
            </div>
          </Link>
        ))}
        {events?.length === 0 && (
          <p className="text-sm text-muted">No experiences match your filters.</p>
        )}
      </div>
    </div>
  );
}

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, TARGET_GROUPS, PRICE_MODES } from "@/lib/types";

const eventSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.enum(CATEGORIES),
  region: z.string().min(2),
  fullAddress: z.string().min(3),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  targetGroup: z.enum(TARGET_GROUPS),
  capacity: z.coerce.number().int().min(1),
  priceCents: z.coerce.number().int().min(0),
  priceMode: z.enum(PRICE_MODES),
  providedItems: z.string().optional(),    // newline-separated
  bringItems: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  isOpenRange: z.coerce.boolean(),
  status: z.enum(["draft", "published"]),
});

export const upsertEvent = async (formData: FormData, eventId?: string) => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("not_authenticated");

  const { data: host } = await supabase
    .from("host_profiles")
    .select("id")
    .eq("profile_id", user.id)
    .single();
  if (!host) throw new Error("not_a_host");

  const raw = Object.fromEntries(formData.entries());
  const parsed = eventSchema.parse(raw);

  const provided = (parsed.providedItems ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const bring = (parsed.bringItems ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const payload = {
    host_id: host.id,
    title: parsed.title,
    description: parsed.description,
    category: parsed.category,
    region: parsed.region,
    full_address: parsed.fullAddress,
    lat: parsed.lat ?? null,
    lng: parsed.lng ?? null,
    target_group: parsed.targetGroup,
    capacity: parsed.capacity,
    price_cents: parsed.priceCents,
    price_mode: parsed.priceMode,
    provided_items: provided,
    bring_items: bring,
    status: parsed.status,
  };

  let id = eventId;
  if (eventId) {
    const { error } = await supabase.from("events").update(payload).eq("id", eventId);
    if (error) throw error;
  } else {
    const { data, error } = await supabase.from("events").insert(payload).select("id").single();
    if (error) throw error;
    id = data!.id;
  }

  // Replace availability with the single window from the form.
  if (id) {
    await supabase.from("event_availability").delete().eq("event_id", id);
    await supabase.from("event_availability").insert({
      event_id: id,
      start_date: parsed.startDate,
      end_date: parsed.endDate,
      is_open_range: parsed.isOpenRange,
    });
  }

  revalidatePath("/dashboard/events");
  return id; // caller can chain a photo upload before redirecting
};

// Photos live on Cloudinary; `storage_path` holds the full delivery URL.
const assertOwnEvent = async (eventId: string) => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("not_authenticated");
  const { data: host } = await supabase
    .from("host_profiles")
    .select("id")
    .eq("profile_id", user.id)
    .single();
  if (!host) throw new Error("not_a_host");
  const { data: event } = await supabase
    .from("events")
    .select("id, host_id")
    .eq("id", eventId)
    .single();
  if (!event || event.host_id !== host.id) throw new Error("not_your_event");
  return supabase;
};

export const addEventPhotos = async (eventId: string, urls: string[]) => {
  if (urls.length === 0) return;
  const supabase = await assertOwnEvent(eventId);

  const { data: existing } = await supabase
    .from("event_media")
    .select("display_order")
    .eq("event_id", eventId)
    .order("display_order", { ascending: false })
    .limit(1);
  const base = (existing?.[0]?.display_order ?? -1) + 1;

  const { error } = await supabase.from("event_media").insert(
    urls.map((url, i) => ({
      event_id: eventId,
      storage_path: url,
      display_order: base + i,
    })),
  );
  if (error) throw error;
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/dashboard/events");
};

export const deleteEventPhoto = async (eventId: string, mediaId: string) => {
  const supabase = await assertOwnEvent(eventId);
  const { data: media } = await supabase
    .from("event_media")
    .select("id, storage_path")
    .eq("id", mediaId)
    .eq("event_id", eventId)
    .single();
  if (!media) throw new Error("not_found");

  const { error } = await supabase.from("event_media").delete().eq("id", mediaId);
  if (error) throw error;

  const { destroyCloudinaryAsset } = await import("@/lib/actions/cloudinary");
  await destroyCloudinaryAsset(media.storage_path).catch(() => {});
  revalidatePath(`/events/${eventId}`);
};

export const setEventStatus = async (eventId: string, status: "draft" | "published" | "unpublished") => {
  const supabase = await createClient();
  const { error } = await supabase.from("events").update({ status }).eq("id", eventId);
  if (error) throw error;
  revalidatePath("/dashboard/events");
  revalidatePath("/discover");
};

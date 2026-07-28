"use server";

import { createHash } from "crypto";
import { createClient } from "@/lib/supabase/server";

const getConfig = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "cloudinary_not_configured — set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in apps/web/.env.local",
    );
  }
  return { cloudName, apiKey, apiSecret };
};

const sign = (params: Record<string, string | number>, apiSecret: string) => {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + apiSecret).digest("hex");
};

export type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

/**
 * Returns a short-lived signature so the browser can upload directly to
 * Cloudinary (no image bytes pass through our server). Host-only.
 */
export const signEventPhotoUpload = async (
  eventId: string,
): Promise<UploadSignature> => {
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

  const { cloudName, apiKey, apiSecret } = getConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `shikor/events/${eventId}`;
  const signature = sign({ folder, timestamp }, apiSecret);
  return { cloudName, apiKey, timestamp, folder, signature };
};

/** Extracts the Cloudinary public_id from a delivery URL. */
const publicIdFromUrl = (url: string): string | null => {
  const m = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
  return m ? m[1] : null;
};

/** Deletes the underlying Cloudinary asset for a delivery URL (best-effort). */
export const destroyCloudinaryAsset = async (url: string) => {
  const publicId = publicIdFromUrl(url);
  if (!publicId) return;
  const { cloudName, apiKey, apiSecret } = getConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = sign({ public_id: publicId, timestamp }, apiSecret);

  const fd = new FormData();
  fd.set("public_id", publicId);
  fd.set("timestamp", String(timestamp));
  fd.set("api_key", apiKey);
  fd.set("signature", signature);
  await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
    method: "POST",
    body: fd,
  });
};

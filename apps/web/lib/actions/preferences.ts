"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const PREFS_COOKIE = "shikor_prefs";
const MAX_AGE_SECONDS = 60 * 60 * 24; // Answers expire after 24h → quiz repeats.

export type GuestPreferences = {
  categories: string[];
  targetGroup: string | null;
  maxPriceCents: number | null;
  skipped?: boolean;
};

export const saveGuestPreferences = async (prefs: GuestPreferences) => {
  const store = await cookies();
  store.set(PREFS_COOKIE, JSON.stringify(prefs), {
    maxAge: MAX_AGE_SECONDS,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  revalidatePath("/discover");
};

export const clearGuestPreferences = async () => {
  const store = await cookies();
  store.delete(PREFS_COOKIE);
  revalidatePath("/discover");
};

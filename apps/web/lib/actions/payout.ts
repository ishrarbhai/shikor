"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export const requestPayout = async (hostId: string) => {
  const supabase = await createClient();
  const { error } = await supabase.rpc("request_payout", { p_host_id: hostId });
  if (error) throw error;
  revalidatePath("/dashboard/wallet");
};

"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, createServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(6),
  role: z.enum(["guest", "host", "both"]),
  bio: z.string().max(500).optional(),
  payoutBankName: z.string().optional(),
  payoutAccountHolder: z.string().optional(),
  payoutAccountNumber: z.string().optional(),
});

export const completeOnboarding = async (
  input: z.infer<typeof schema>,
): Promise<{ error: string } | void> => {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const fieldMessages: Record<string, string> = {
      fullName: "Please enter your full name (at least 2 characters).",
      phone: "Please enter a valid phone number (at least 6 digits).",
      bio: "Your bio is too long — keep it under 500 characters.",
    };
    return {
      error:
        fieldMessages[String(issue?.path[0])] ??
        "Please check your details and try again.",
    };
  }
  const parsed = result.data;

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error("completeOnboarding: SUPABASE_SERVICE_ROLE_KEY is not set");
    return {
      error:
        "The server is missing its SUPABASE_SERVICE_ROLE_KEY configuration — add it to the environment variables and redeploy.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You're signed out — please sign in again." };

  // Upsert via the service client: the profile row can be missing (e.g. after
  // a DB reset auth users survive but public rows don't), and RLS has no
  // insert policy for profiles. The id is forced to the authenticated user.
  const svc = createServiceClient();
  const { error: profileError } = await svc.from("profiles").upsert(
    {
      id: user.id,
      full_name: parsed.fullName,
      phone: parsed.phone,
      role: parsed.role,
      onboarded_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (profileError) {
    console.error("completeOnboarding: profile upsert failed", profileError);
    return { error: "Couldn't save your profile — please try again." };
  }

  if (parsed.role !== "guest") {
    // Create host_profile if missing
    const { data: existing } = await supabase
      .from("host_profiles")
      .select("id")
      .eq("profile_id", user.id)
      .maybeSingle();

    const masked = parsed.payoutAccountNumber
      ? parsed.payoutAccountNumber.slice(-4).padStart(4, "•")
      : null;

    const hostPayload = {
      bio: parsed.bio ?? null,
      payout_bank_name: parsed.payoutBankName ?? null,
      payout_account_holder: parsed.payoutAccountHolder ?? null,
      payout_account_masked: masked,
    };
    const { error: hostError } = existing
      ? await supabase.from("host_profiles").update(hostPayload).eq("id", existing.id)
      : await supabase
          .from("host_profiles")
          .insert({ profile_id: user.id, ...hostPayload });
    if (hostError) {
      console.error("completeOnboarding: host profile save failed", hostError);
      return { error: "Couldn't save your host details — please try again." };
    }
  }

  redirect(parsed.role === "guest" ? "/discover" : "/dashboard");
};

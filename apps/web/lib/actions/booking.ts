"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  eventId: z.string().uuid(),
  startDate: z.string(),
  endDate: z.string(),
  guests: z.coerce.number().int().min(1),
});

// Business-rule errors raised by the create_booking_with_ledger function.
const BOOKING_ERRORS: Record<string, string> = {
  event_not_available: "This experience is no longer available for booking.",
  exceeds_capacity: "That's more guests than this experience can host.",
  date_not_available:
    "Those dates aren't available for this experience — pick dates inside the host's availability window.",
};

export const createBooking = async (
  input: z.infer<typeof schema>,
): Promise<{ error: string } | void> => {
  const parsed = schema.parse(input);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in to book." };

  // RPC: creates booking + ledger entries atomically.
  const { data, error } = await supabase.rpc("create_booking_with_ledger", {
    p_event_id: parsed.eventId,
    p_guest_id: user.id,
    p_start_date: parsed.startDate,
    p_end_date: parsed.endDate,
    p_guests: parsed.guests,
  });

  if (error) {
    return {
      error:
        BOOKING_ERRORS[error.message] ??
        "Booking failed — please try again in a moment.",
    };
  }
  const ref = data?.[0]?.reference;
  if (!ref) return { error: "Booking failed — please try again in a moment." };

  redirect(`/bookings/${ref}`);
};

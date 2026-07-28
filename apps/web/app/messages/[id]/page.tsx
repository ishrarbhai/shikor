import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MessageCircle, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { MessageThread } from "./MessageThread";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: conversation } = await supabase
    .from("conversations")
    .select(
      "id, booking_id, host_id, guest_id, bookings(reference)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!conversation) notFound();

  const { data: messages } = await supabase
    .from("messages")
    .select("id, sender_id, body, created_at")
    .eq("conversation_id", id)
    .order("created_at");

  const reference = (conversation.bookings as unknown as { reference: string })?.reference;

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-up">
      <div className="space-y-3">
        <Link
          href="/messages"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-fg"
        >
          <ArrowLeft size={15} />
          All messages
        </Link>
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-subtle text-accent">
            <MessageCircle size={19} />
          </span>
          <div>
            <h1 className="font-display text-xl font-medium tracking-tight text-fg">
              Booking {reference}
            </h1>
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck size={13} className="text-accent" />
              All contact stays in-app — personal details are auto-redacted.
            </p>
          </div>
        </div>
      </div>
      <MessageThread
        conversationId={id}
        meId={user.id}
        initial={messages ?? []}
      />
    </div>
  );
}

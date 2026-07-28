import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageCircle, ChevronRight, Inbox } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export default async function MessagesIndex() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: conversations } = await supabase
    .from("conversations")
    .select(
      "id, booking_id, host_id, guest_id, created_at, bookings(reference, start_date), messages(body, created_at)",
    )
    .or(`guest_id.eq.${user.id},host_id.eq.${user.id}`)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl space-y-8 animate-fade-up">
      <div>
        <h1 className="font-display text-display-sm text-fg">Messages</h1>
        <p className="mt-1.5 text-muted">
          Conversations with your hosts and guests — all contact stays in-app.
        </p>
      </div>

      <div className="space-y-3">
        {conversations?.map((c) => {
          const msgs = (c.messages as unknown as { body: string; created_at: string }[]) ?? [];
          const lastMsg = msgs[msgs.length - 1];
          const reference = (c.bookings as unknown as { reference: string })?.reference;
          return (
            <Link key={c.id} href={`/messages/${c.id}`} className="card-hover group flex items-center gap-4 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-subtle text-accent">
                <MessageCircle size={19} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium text-fg">
                    Booking {reference ?? "—"}
                  </span>
                  <span className="shrink-0 text-xs text-subtle">
                    {lastMsg ? formatDate(lastMsg.created_at) : ""}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-sm text-muted">
                  {lastMsg?.body ?? "No messages yet — say hello!"}
                </span>
              </span>
              <ChevronRight
                size={17}
                className="shrink-0 text-subtle transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          );
        })}

        {(!conversations || conversations.length === 0) && (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-subtle text-accent">
              <Inbox size={22} />
            </span>
            <div>
              <p className="font-medium text-fg">No conversations yet</p>
              <p className="mt-1 text-sm text-muted">
                When you book an experience — or host a guest — your chat will appear here.
              </p>
            </div>
            <Link href="/discover" className="btn-secondary btn-sm mt-2">
              Explore experiences
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

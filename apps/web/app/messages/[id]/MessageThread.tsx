"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Send, MessagesSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/shared";
import { sendMessage } from "@/lib/actions/message";
import { formatDate } from "@/lib/utils";

type Message = {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

const PHONE_RE = /(\+?\d[\d\s-]{7,}\d)/g;
const EMAIL_RE = /[\w.-]+@[\w.-]+\.\w+/g;

const redact = (s: string) =>
  s.replace(PHONE_RE, "[redacted phone]").replace(EMAIL_RE, "[redacted email]");

export const MessageThread = ({
  conversationId,
  meId,
  initial,
}: {
  conversationId: string;
  meId: string;
  initial: Message[];
}) => {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [draft, setDraft] = useState("");
  const [pending, start] = useTransition();
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`conv-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          setMessages((m) => [...m, payload.new as Message]);
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  return (
    <div className="card overflow-hidden">
      <div
        ref={scroller}
        className="flex h-[28rem] flex-col gap-1.5 overflow-y-auto bg-surface/60 p-4 sm:h-[32rem] sm:p-5"
      >
        {messages.length === 0 && (
          <div className="m-auto flex flex-col items-center gap-2 text-center">
            <MessagesSquare size={26} className="text-subtle" />
            <p className="text-sm text-muted">No messages yet — start the conversation.</p>
          </div>
        )}
        {messages.map((m, i) => {
          const mine = m.sender_id === meId;
          const prev = messages[i - 1];
          const newGroup = !prev || prev.sender_id !== m.sender_id;
          return (
            <div
              key={m.id}
              className={`flex flex-col ${mine ? "items-end" : "items-start"} ${
                newGroup && i > 0 ? "mt-3" : ""
              }`}
            >
              <div
                className={`max-w-[80%] px-3.5 py-2 text-sm leading-relaxed shadow-xs ${
                  mine
                    ? "rounded-2xl rounded-br-md bg-accent text-accent-fg"
                    : "rounded-2xl rounded-bl-md border border-border bg-surface-raised text-fg"
                }`}
              >
                <p className="whitespace-pre-line break-words">{redact(m.body)}</p>
              </div>
              <span
                className={`mt-1 px-1 text-[10px] tracking-wide text-subtle ${
                  mine ? "text-right" : ""
                }`}
              >
                {formatDate(m.created_at)}
              </span>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const body = draft;
          setDraft("");
          start(async () => {
            await sendMessage(conversationId, body);
          });
        }}
        className="flex items-center gap-2.5 border-t border-border bg-surface-raised p-3"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="input h-11 flex-1 rounded-full border-border bg-surface px-4"
          placeholder="Write a message…"
          aria-label="Message"
        />
        <button
          type="submit"
          disabled={pending || !draft.trim()}
          aria-label="Send message"
          className="btn-primary h-11 w-11 shrink-0 rounded-full p-0"
        >
          <Send size={17} className="-ml-0.5" />
        </button>
      </form>
    </div>
  );
};

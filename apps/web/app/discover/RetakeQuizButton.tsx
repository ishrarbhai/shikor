"use client";

import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { clearGuestPreferences } from "@/lib/actions/preferences";

export const RetakeQuizButton = () => {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => clearGuestPreferences())}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-opacity hover:opacity-80 disabled:opacity-50"
    >
      <RefreshCw size={13} className={pending ? "animate-spin" : ""} />
      Retake quiz
    </button>
  );
};

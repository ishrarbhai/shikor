"use client";

import { useState, useTransition } from "react";
import { AlertCircle, CalendarDays, Loader2, Wallet } from "lucide-react";
import { createBooking } from "@/lib/actions/booking";
import { formatDate, formatPrice } from "@/lib/utils";

type Event = {
  id: string;
  title: string;
  capacity: number;
  price_cents: number;
  price_mode: "per_person" | "per_group";
};

type Availability = {
  start_date: string;
  end_date: string;
  is_open_range: boolean;
};

export const BookForm = ({
  event,
  availability,
}: {
  event: Event;
  availability?: Availability;
}) => {
  const [startDate, setStartDate] = useState(availability?.start_date ?? "");
  const [endDate, setEndDate] = useState(availability?.end_date ?? "");
  const [guests, setGuests] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const total =
    event.price_mode === "per_person" ? event.price_cents * guests : event.price_cents;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const res = await createBooking({
            eventId: event.id,
            startDate,
            endDate,
            guests,
          });
          if (res?.error) setError(res.error);
        });
      }}
      className="card space-y-4 p-6"
    >
      {availability ? (
        <div className="flex items-start gap-3 rounded-lg bg-accent-subtle px-4 py-3">
          <CalendarDays size={17} className="mt-0.5 shrink-0 text-accent" />
          <div className="text-sm">
            <p className="font-medium text-fg">
              Available {formatDate(availability.start_date)} –{" "}
              {formatDate(availability.end_date)}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {availability.is_open_range
                ? "Pick any dates within this window."
                : `Fixed start — this experience begins on ${formatDate(availability.start_date)}.`}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning/5 px-4 py-3 text-sm text-warning">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          The host hasn&apos;t set availability dates yet — booking may not go through.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date">
          <input
            type="date"
            required
            min={availability?.start_date}
            max={availability?.end_date}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            readOnly={availability ? !availability.is_open_range : false}
            className={`input ${
              availability && !availability.is_open_range
                ? "pointer-events-none opacity-70"
                : ""
            }`}
          />
        </Field>
        <Field label="End date">
          <input
            type="date"
            required
            min={startDate}
            max={availability?.end_date}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input"
          />
        </Field>
      </div>

      <Field label={`Guests (max ${event.capacity})`}>
        <input
          type="number"
          min={1}
          max={event.capacity}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="input"
        />
      </Field>

      <div className="rounded-lg bg-surface p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Total</span>
          <span className="font-semibold">{formatPrice(total)}</span>
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
          <Wallet size={13} />
          Charged to your dummy wallet. Full address & host contact unlock after confirmation.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <button type="submit" disabled={pending} className="btn-primary btn-md w-full">
        {pending && <Loader2 size={16} className="animate-spin" />}
        {pending ? "Reserving…" : "Pay & confirm booking"}
      </button>
    </form>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="label mb-1.5 block">{label}</span>
    {children}
  </label>
);

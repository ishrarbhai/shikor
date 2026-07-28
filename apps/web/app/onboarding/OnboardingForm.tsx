"use client";

import { useState } from "react";
import { completeOnboarding } from "./actions";

type Step = 1 | 2 | 3;

export const OnboardingForm = ({ defaultName }: { defaultName: string }) => {
  const [step, setStep] = useState<Step>(1);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: defaultName,
    phone: "",
    role: "guest" as "guest" | "host" | "both",
    bio: "",
    payoutBankName: "",
    payoutAccountHolder: "",
    payoutAccountNumber: "",
  });

  const update = (patch: Partial<typeof form>) => setForm({ ...form, ...patch });

  const onSubmit = async () => {
    setPending(true);
    setError(null);
    try {
      const res = await completeOnboarding(form);
      if (res?.error) {
        setError(res.error);
        setPending(false);
      }
      // On success the action redirects, so this component unmounts.
    } catch {
      setError("Something went wrong — please try again.");
      setPending(false);
    }
  };

  return (
    <div className="space-y-6 rounded border border-border bg-bg p-6">
      <div className="flex gap-2 text-xs">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className={`h-1 flex-1 rounded ${n <= step ? "bg-accent" : "bg-muted"}`}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Contact</h2>
          <Field label="Full name">
            <input
              required
              value={form.fullName}
              onChange={(e) => update({ fullName: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Phone">
            <input
              required
              type="tel"
              value={form.phone}
              onChange={(e) => update({ phone: e.target.value })}
              className={inputCls}
              placeholder="+880…"
            />
          </Field>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              disabled={!form.fullName || !form.phone}
              className={btnPrimary}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Role</h2>
          <p className="text-sm text-muted">
            You can be a guest, host, or both. Hosts complete the next step.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(["guest", "host", "both"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => update({ role: r })}
                className={`rounded border px-3 py-2 text-sm capitalize ${
                  form.role === r ? "border-accent bg-accent/10" : "border-border"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          {form.role !== "guest" && (
            <Field label="Short bio (shown on your listings)">
              <textarea
                value={form.bio}
                onChange={(e) => update({ bio: e.target.value })}
                rows={3}
                className={inputCls}
                placeholder="e.g. third-generation rice farmer…"
              />
            </Field>
          )}
          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(1)} className={btnGhost}>
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(form.role === "guest" ? 3 : 3)}
              className={btnPrimary}
            >
              {form.role === "guest" ? "Skip" : "Next"}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Payout details</h2>
          {form.role === "guest" ? (
            <p className="text-sm text-muted">
              You can skip this — you&apos;ll only need payout details if you host.
            </p>
          ) : (
            <>
              <Field label="Bank name">
                <input
                  value={form.payoutBankName}
                  onChange={(e) => update({ payoutBankName: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Account holder">
                <input
                  value={form.payoutAccountHolder}
                  onChange={(e) => update({ payoutAccountHolder: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Account number">
                <input
                  value={form.payoutAccountNumber}
                  onChange={(e) => update({ payoutAccountNumber: e.target.value })}
                  className={inputCls}
                  placeholder="we&apos;ll store only the last 4 digits"
                />
              </Field>
            </>
          )}
          {error && (
            <p className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
              {error}
            </p>
          )}
          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(2)} className={btnGhost}>
              Back
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={pending}
              className={btnPrimary}
            >
              {pending ? "Saving…" : "Finish setup"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const inputCls =
  "w-full rounded border border-border bg-bg px-3 py-2 text-sm focus:border-accent focus:outline-none";
const btnPrimary =
  "rounded bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50";
const btnGhost = "rounded border border-border px-4 py-2 text-sm hover:bg-muted";

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="mb-1 block text-sm font-medium">{label}</span>
    {children}
  </label>
);

"use client";

import { useState, useTransition } from "react";
import {
  Tractor,
  Car,
  Scissors,
  Wrench,
  Flower2,
  ChefHat,
  Mountain,
  Palette,
  User,
  Users,
  House,
  Heart,
  Coins,
  Banknote,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Check,
} from "lucide-react";
import { CATEGORIES } from "@/lib/types";
import { categoryLabel } from "@/lib/utils";
import { saveGuestPreferences } from "@/lib/actions/preferences";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Farming: <Tractor size={18} />,
  Automotive: <Car size={18} />,
  Crafting: <Scissors size={18} />,
  "Home & Maintenance": <Wrench size={18} />,
  Wellness: <Flower2 size={18} />,
  Culinary: <ChefHat size={18} />,
  Adventure: <Mountain size={18} />,
  Arts: <Palette size={18} />,
};

const GROUPS = [
  { value: "Solo", label: "Just me", icon: <User size={18} /> },
  { value: "Friends", label: "With friends", icon: <Users size={18} /> },
  { value: "Family", label: "With family", icon: <House size={18} /> },
  { value: "Couples", label: "As a couple", icon: <Heart size={18} /> },
];

const BUDGETS = [
  { value: 100000, label: "Under ৳1,000", sub: "Keep it light", icon: <Coins size={18} /> },
  { value: 500000, label: "Up to ৳5,000", sub: "Room to explore", icon: <Banknote size={18} /> },
  { value: null, label: "Any budget", sub: "Show me everything", icon: <Sparkles size={18} /> },
];

export const PreferenceQuiz = () => {
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [group, setGroup] = useState<string | null>(null);
  const [budget, setBudget] = useState<number | null | undefined>(undefined);
  const [pending, start] = useTransition();

  const toggleCategory = (c: string) =>
    setCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );

  const finish = (skipped: boolean) => {
    start(async () => {
      await saveGuestPreferences(
        skipped
          ? { categories: [], targetGroup: null, maxPriceCents: null, skipped: true }
          : {
              categories,
              targetGroup: group,
              maxPriceCents: budget ?? null,
            },
      );
    });
  };

  const steps = [
    {
      title: "What sounds fun to you?",
      hint: "Pick as many as you like.",
      valid: categories.length > 0,
    },
    { title: "Who's coming along?", hint: "We'll match the vibe.", valid: group != null },
    {
      title: "What's your budget?",
      hint: "Per person, roughly.",
      valid: budget !== undefined,
    },
  ];
  const current = steps[step];
  const last = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-fg/40 p-4 backdrop-blur-sm animate-fade-in">
      <div className="card w-full max-w-lg p-6 sm:p-8 animate-fade-up">
        <div className="mb-6 flex items-center justify-between">
          <span className="badge-accent">
            <Sparkles size={12} />
            Tailor your feed
          </span>
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-250 ${
                  i === step ? "w-6 bg-accent" : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>
        </div>

        <h2 className="font-display text-display-sm text-fg">{current.title}</h2>
        <p className="mt-1 text-sm text-muted">{current.hint}</p>

        <div className="mt-6">
          {step === 0 && (
            <div className="grid grid-cols-2 gap-2.5">
              {CATEGORIES.map((c) => (
                <OptionButton
                  key={c}
                  icon={CATEGORY_ICONS[c]}
                  label={categoryLabel(c)}
                  selected={categories.includes(c)}
                  onClick={() => toggleCategory(c)}
                />
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="grid grid-cols-2 gap-2.5">
              {GROUPS.map((g) => (
                <OptionButton
                  key={g.value}
                  icon={g.icon}
                  label={g.label}
                  selected={group === g.value}
                  onClick={() => setGroup(g.value)}
                />
              ))}
            </div>
          )}
          {step === 2 && (
            <div className="space-y-2.5">
              {BUDGETS.map((b) => (
                <OptionButton
                  key={b.label}
                  icon={b.icon}
                  label={b.label}
                  sub={b.sub}
                  selected={budget === b.value}
                  onClick={() => setBudget(b.value)}
                  wide
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-7 flex items-center justify-between">
          <button
            type="button"
            onClick={() => finish(true)}
            disabled={pending}
            className="text-sm text-subtle transition-colors hover:text-fg"
          >
            Skip for now
          </button>
          <div className="flex gap-2.5">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                disabled={pending}
                className="btn-secondary btn-md"
              >
                <ArrowLeft size={15} />
                Back
              </button>
            )}
            <button
              type="button"
              disabled={!current.valid || pending}
              onClick={() => (last ? finish(false) : setStep(step + 1))}
              className="btn-primary btn-md"
            >
              {pending ? (
                <Loader2 size={15} className="animate-spin" />
              ) : last ? (
                <Check size={15} />
              ) : null}
              {last ? "Show my experiences" : "Continue"}
              {!last && <ArrowRight size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const OptionButton = ({
  icon,
  label,
  sub,
  selected,
  onClick,
  wide,
}: {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  selected: boolean;
  onClick: () => void;
  wide?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={selected}
    className={`flex items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-sm font-medium transition-all duration-200 ${
      wide ? "w-full" : ""
    } ${
      selected
        ? "border-accent bg-accent-subtle text-accent shadow-xs"
        : "border-border bg-surface-raised text-fg hover:border-border-strong hover:bg-surface"
    }`}
  >
    <span className={selected ? "text-accent" : "text-muted"}>{icon}</span>
    <span className="min-w-0">
      <span className="block truncate">{label}</span>
      {sub && <span className="block text-xs font-normal text-muted">{sub}</span>}
    </span>
  </button>
);

"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { categoryLabel } from "@/lib/utils";

export const DiscoverFilters = ({
  categories,
  targetGroups,
  regions,
  active,
}: {
  categories: readonly string[];
  targetGroups: readonly string[];
  regions: string[];
  active: { category?: string; region?: string; priceMax?: string; targetGroup?: string };
}) => {
  const router = useRouter();
  const search = useSearchParams();
  const [pending, start] = useTransition();

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(search.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => router.push(`/discover?${next.toString()}`));
  };

  return (
    <div className="grid gap-2 rounded border border-border bg-muted p-3 sm:grid-cols-4">
      <Select
        label="Category"
        value={active.category ?? ""}
        onChange={(v) => update("category", v)}
        options={[
          { value: "", label: "All" },
          ...categories.map((c) => ({ value: c, label: categoryLabel(c) })),
        ]}
      />
      <Select
        label="Region"
        value={active.region ?? ""}
        onChange={(v) => update("region", v)}
        options={[{ value: "", label: "Any" }, ...regions.map((r) => ({ value: r, label: r }))]}
      />
      <Select
        label="Group"
        value={active.targetGroup ?? ""}
        onChange={(v) => update("targetGroup", v)}
        options={[
          { value: "", label: "Any" },
          ...targetGroups.map((t) => ({ value: t, label: t })),
        ]}
      />
      <div className="flex flex-col">
        <label className="mb-1 text-xs font-medium">Max price (BDT)</label>
        <input
          type="number"
          placeholder="e.g. 2000000"
          defaultValue={active.priceMax ?? ""}
          onBlur={(e) => update("priceMax", e.target.value)}
          className="rounded border border-border bg-bg px-2 py-1.5 text-sm"
        />
      </div>
      {pending && <p className="col-span-full text-xs text-muted">Updating…</p>}
    </div>
  );
};

const Select = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) => (
  <div className="flex flex-col">
    <label className="mb-1 text-xs font-medium">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded border border-border bg-bg px-2 py-1.5 text-sm"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
);

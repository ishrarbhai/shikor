"use client";

import { useState, useTransition } from "react";
import {
  PenLine,
  Tags,
  CalendarDays,
  Banknote,
  MapPin,
  Package,
  ImagePlus,
  Save,
  Sparkles,
  Loader2,
  X,
  AlertCircle,
} from "lucide-react";
import { CATEGORIES, TARGET_GROUPS, PRICE_MODES } from "@/lib/types";
import { categoryLabel } from "@/lib/utils";
import { upsertEvent, addEventPhotos, deleteEventPhoto } from "@/lib/actions/event";
import { signEventPhotoUpload } from "@/lib/actions/cloudinary";
import { uploadToCloudinary } from "@/lib/cloudinary-client";

type Availability = {
  start_date: string;
  end_date: string;
  is_open_range: boolean;
};

type Media = {
  id: string;
  storage_path: string;
};

type EventInput = {
  id?: string;
  title: string;
  description: string;
  category: (typeof CATEGORIES)[number];
  region: string;
  full_address: string;
  lat: number | null;
  lng: number | null;
  target_group: (typeof TARGET_GROUPS)[number];
  capacity: number;
  price_cents: number;
  price_mode: (typeof PRICE_MODES)[number];
  provided_items: string[];
  bring_items: string[];
  status: "draft" | "published" | "unpublished";
  event_availability?: Availability[];
  event_media?: Media[];
};

export const EventForm = ({ event }: { event?: EventInput }) => {
  const initial: EventInput | undefined = event;
  const av = initial?.event_availability?.[0];

  const [form, setForm] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: (initial?.category ?? "Farming") as (typeof CATEGORIES)[number],
    region: initial?.region ?? "",
    fullAddress: initial?.full_address ?? "",
    lat: initial?.lat ?? null,
    lng: initial?.lng ?? null,
    targetGroup: (initial?.target_group ?? "Solo") as (typeof TARGET_GROUPS)[number],
    capacity: initial?.capacity ?? 4,
    priceCents: initial?.price_cents ?? 500000,
    priceMode: (initial?.price_mode ?? "per_person") as (typeof PRICE_MODES)[number],
    providedItems: (initial?.provided_items ?? []).join("\n"),
    bringItems: (initial?.bring_items ?? []).join("\n"),
    startDate: av?.start_date ?? "",
    endDate: av?.end_date ?? "",
    isOpenRange: av?.is_open_range ?? true,
  });

  const [pending, startTransition] = useTransition();
  const [newPhotos, setNewPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<Media[]>(
    initial?.event_media ?? [],
  );
  const [error, setError] = useState<string | null>(null);

  const addPhotos = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    // Snapshot immediately — FileList is live and empties when the input resets.
    const picked = Array.from(files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setNewPhotos((prev) => [...prev, ...picked]);
  };

  const removeNewPhoto = (preview: string) => {
    URL.revokeObjectURL(preview);
    setNewPhotos((prev) => prev.filter((p) => p.preview !== preview));
  };

  const removeExistingPhoto = (mediaId: string) => {
    if (!initial?.id) return;
    if (!window.confirm("Delete this photo? This can't be undone.")) return;
    setExistingPhotos((prev) => prev.filter((m) => m.id !== mediaId));
    startTransition(async () => {
      try {
        await deleteEventPhoto(initial.id!, mediaId);
      } catch {
        setError("Couldn't delete the photo — please try again.");
      }
    });
  };

  const onSubmit = (status: "draft" | "published") => {
    const fd = new FormData();
    fd.set("title", form.title);
    fd.set("description", form.description);
    fd.set("category", form.category);
    fd.set("region", form.region);
    fd.set("fullAddress", form.fullAddress);
    if (form.lat != null) fd.set("lat", String(form.lat));
    if (form.lng != null) fd.set("lng", String(form.lng));
    fd.set("targetGroup", form.targetGroup);
    fd.set("capacity", String(form.capacity));
    fd.set("priceCents", String(form.priceCents));
    fd.set("priceMode", form.priceMode);
    fd.set("providedItems", form.providedItems);
    fd.set("bringItems", form.bringItems);
    fd.set("startDate", form.startDate);
    fd.set("endDate", form.endDate);
    fd.set("isOpenRange", String(form.isOpenRange));
    fd.set("status", status);

    setError(null);
    startTransition(async () => {
      try {
        const newId = await upsertEvent(fd, initial?.id);
        const targetId = initial?.id ?? newId;
        if (newPhotos.length > 0 && targetId) {
          const sig = await signEventPhotoUpload(targetId);
          const urls: string[] = [];
          for (const p of newPhotos) {
            urls.push(await uploadToCloudinary(p.file, sig));
          }
          await addEventPhotos(targetId, urls);
        }
        // Server action returned without redirect — navigate manually.
        window.location.href = "/dashboard/events";
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong — please try again.");
      }
    });
  };

  return (
    <form className="space-y-5">
      <Section
        icon={<PenLine size={18} />}
        title="Title & description"
        hint="First impressions — make it vivid and specific."
      >
        <Field label="Title">
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input"
            placeholder="e.g. A day of rice harvesting in Tangail"
          />
        </Field>
        <Field label="Description">
          <textarea
            required
            rows={5}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input h-auto py-2.5 leading-relaxed"
            placeholder="What will guests do, see, taste, and learn?"
          />
        </Field>
      </Section>

      <Section
        icon={<Tags size={18} />}
        title="Category & audience"
        hint="Helps the right guests find your experience."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as any })}
              className="input"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{categoryLabel(c)}</option>
              ))}
            </select>
          </Field>
          <Field label="Target group">
            <select
              value={form.targetGroup}
              onChange={(e) => setForm({ ...form, targetGroup: e.target.value as any })}
              className="input"
            >
              {TARGET_GROUPS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section
        icon={<CalendarDays size={18} />}
        title="Dates & availability"
        hint="When can guests visit?"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date">
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="input"
            />
          </Field>
          <Field label="End date">
            <input
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="input"
            />
          </Field>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong">
          <input
            type="checkbox"
            checked={form.isOpenRange}
            onChange={(e) => setForm({ ...form, isOpenRange: e.target.checked })}
            className="mt-0.5 h-4 w-4 shrink-0 rounded accent-accent"
          />
          <span>
            <span className="block text-sm font-medium">Open date range</span>
            <span className="help">Guests can pick any date within this window.</span>
          </span>
        </label>
      </Section>

      <Section
        icon={<Banknote size={18} />}
        title="Capacity & price"
        hint="Set how many guests you can host and what it costs."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Max participants">
            <input
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
              className="input"
            />
          </Field>
          <Field label="Price (cents)" help={`≈ ৳${(form.priceCents / 100).toLocaleString()}`}>
            <input
              type="number"
              min={0}
              value={form.priceCents}
              onChange={(e) => setForm({ ...form, priceCents: Number(e.target.value) })}
              className="input"
            />
          </Field>
          <Field label="Pricing mode">
            <select
              value={form.priceMode}
              onChange={(e) => setForm({ ...form, priceMode: e.target.value as any })}
              className="input"
            >
              <option value="per_person">Per person</option>
              <option value="per_group">Per group</option>
            </select>
          </Field>
        </div>
      </Section>

      <Section
        icon={<MapPin size={18} />}
        title="Location"
        hint="Only the region is public — the full address is shared after booking."
      >
        <Field label="Region (public)">
          <input
            value={form.region}
            onChange={(e) => setForm({ ...form, region: e.target.value })}
            className="input"
            placeholder="e.g. Tangail"
          />
        </Field>
        <Field label="Full address (private — revealed after booking)">
          <input
            value={form.fullAddress}
            onChange={(e) => setForm({ ...form, fullAddress: e.target.value })}
            className="input"
            placeholder="Village, union, upazila…"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Latitude">
            <input
              type="number"
              step="0.0001"
              value={form.lat ?? ""}
              onChange={(e) => setForm({ ...form, lat: e.target.value ? Number(e.target.value) : null })}
              className="input"
            />
          </Field>
          <Field label="Longitude">
            <input
              type="number"
              step="0.0001"
              value={form.lng ?? ""}
              onChange={(e) => setForm({ ...form, lng: e.target.value ? Number(e.target.value) : null })}
              className="input"
            />
          </Field>
        </div>
      </Section>

      <Section
        icon={<Package size={18} />}
        title="What's provided vs what to bring"
        hint="Set clear expectations before guests arrive."
      >
        <Field label="Provided (one per line)">
          <textarea
            rows={3}
            value={form.providedItems}
            onChange={(e) => setForm({ ...form, providedItems: e.target.value })}
            className="input h-auto py-2.5 leading-relaxed"
            placeholder={"Lunch\nTools & gloves"}
          />
        </Field>
        <Field label="Bring (one per line)">
          <textarea
            rows={3}
            value={form.bringItems}
            onChange={(e) => setForm({ ...form, bringItems: e.target.value })}
            className="input h-auto py-2.5 leading-relaxed"
            placeholder={"Comfortable shoes\nSun hat"}
          />
        </Field>
      </Section>

      <Section
        icon={<ImagePlus size={18} />}
        title="Photos"
        hint="A great cover photo can double your bookings — add a few angles."
      >
        {(existingPhotos.length > 0 || newPhotos.length > 0) && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {existingPhotos.map((m) => (
              <PhotoTile
                key={m.id}
                src={m.storage_path}
                onRemove={() => removeExistingPhoto(m.id)}
              />
            ))}
            {newPhotos.map((p) => (
              <PhotoTile
                key={p.preview}
                src={p.preview}
                pending
                onRemove={() => removeNewPhoto(p.preview)}
              />
            ))}
          </div>
        )}
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong bg-surface px-6 py-8 text-center transition-colors hover:border-accent hover:bg-accent-subtle/40">
          <ImagePlus size={22} className="text-muted" />
          <span className="text-sm font-medium">Click to add photos</span>
          <span className="help">JPG or PNG, landscape works best — you can pick several</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              addPhotos(e.target.files);
              e.target.value = "";
            }}
            className="sr-only"
          />
        </label>
      </Section>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => onSubmit("draft")}
          disabled={pending}
          className="btn-secondary btn-md"
        >
          <Save size={16} />
          Save draft
        </button>
        <button
          type="button"
          onClick={() => onSubmit("published")}
          disabled={pending}
          className="btn-primary btn-md"
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {pending ? "Saving…" : initial?.id ? "Save & publish" : "Publish"}
        </button>
      </div>
    </form>
  );
};

const PhotoTile = ({
  src,
  pending,
  onRemove,
}: {
  src: string;
  pending?: boolean;
  onRemove: () => void;
}) => (
  <div className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt="" className="h-full w-full object-cover" />
    {pending && (
      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-fg/70 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
        Uploads on save
      </span>
    )}
    <button
      type="button"
      onClick={onRemove}
      aria-label="Delete photo"
      title="Delete photo"
      className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-fg/60 text-white shadow-sm backdrop-blur-sm transition-colors hover:bg-danger"
    >
      <X size={14} />
    </button>
  </div>
);

const Section = ({
  icon,
  title,
  hint,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <section className="card p-6 sm:p-7">
    <header className="mb-5 flex items-start gap-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-subtle text-accent">
        {icon}
      </span>
      <div>
        <h3 className="font-display text-lg font-medium tracking-tight text-fg">{title}</h3>
        {hint && <p className="help mt-0.5">{hint}</p>}
      </div>
    </header>
    <div className="space-y-4">{children}</div>
  </section>
);

const Field = ({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="label mb-1.5 flex items-baseline justify-between">
      {label}
      {help && <span className="help font-normal">{help}</span>}
    </span>
    {children}
  </label>
);

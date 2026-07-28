export const CATEGORIES = [
  "Farming",
  "Automotive",
  "Crafting",
  "Home & Maintenance",
  "Wellness",
  "Culinary",
  "Adventure",
  "Arts",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const TARGET_GROUPS = ["Solo", "Friends", "Family", "Couples"] as const;
export type TargetGroup = (typeof TARGET_GROUPS)[number];

export const PRICE_MODES = ["per_person", "per_group"] as const;
export type PriceMode = (typeof PRICE_MODES)[number];

export const EVENT_STATUSES = ["draft", "published", "unpublished"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const BOOKING_STATUSES = [
  "pending_payment",
  "confirmed",
  "cancelled",
  "completed",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const LEDGER_ENTRY_TYPES = ["credit", "fee", "refund", "payout"] as const;
export type LedgerEntryType = (typeof LEDGER_ENTRY_TYPES)[number];

export const PAYOUT_STATUSES = [
  "pending",
  "payout_requested",
  "paid",
  "reversed",
] as const;
export type PayoutStatus = (typeof PAYOUT_STATUSES)[number];

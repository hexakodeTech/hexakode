export const OFFER_ID = "year-end-2026" as const;
export const OFFER_PLACEHOLDER_EMAIL = "year-end-offer@hexakode.in" as const;
export const OFFER_BUDGET_MARKER = "year-end-offer" as const;

export const OFFER_STARTS_AT = "2026-12-01T00:00:00+05:30" as const;
export const OFFER_ENDS_AT = "2026-12-31T23:59:59+05:30" as const;

export const OFFER_FEATURED_PROJECT_SLUGS = [
  "revopz-website",
  "revopz-internal-management-system",
] as const;

export const OFFER_ROBOTS = {
  index: false,
  follow: false,
} as const;

export type OfferState = "before" | "live" | "ended";

const STARTS_MS = Date.parse(OFFER_STARTS_AT);
const ENDS_MS = Date.parse(OFFER_ENDS_AT);
const IST_OFFSET_MS = 5.5 * 3_600_000;
const MS_PER_DAY = 86_400_000;

function toIstCalendarDay(ms: number): number {
  return Math.floor((ms + IST_OFFSET_MS) / MS_PER_DAY);
}

/**
 * Pure offer window evaluator.
 * Supports non-production override via NEXT_PUBLIC_OFFER_FORCE_STATE ("before" | "live" | "ended").
 */
export function getOfferState(now: Date = new Date()): OfferState {
  if (process.env.NODE_ENV !== "production") {
    const forced = process.env.NEXT_PUBLIC_OFFER_FORCE_STATE;
    if (forced === "before" || forced === "live" || forced === "ended") {
      return forced;
    }
  }

  const ms = now.getTime();
  if (ms < STARTS_MS) return "before";
  if (ms <= ENDS_MS) return "live";
  return "ended";
}

/**
 * Returns the IST calendar-day count until start (when "before") or remaining inclusive
 * of today (when "live"), or 0 when "ended".
 */
export function getOfferDayCount(now: Date = new Date()): number {
  const state = getOfferState(now);
  const currentDay = toIstCalendarDay(now.getTime());

  if (state === "before") {
    const startDay = toIstCalendarDay(STARTS_MS);
    return Math.max(1, startDay - currentDay);
  }

  if (state === "live") {
    const endDay = toIstCalendarDay(ENDS_MS);
    return Math.max(1, endDay - currentDay + 1);
  }

  return 0;
}

export function formatOfferStatusText(now: Date = new Date()): string {
  const state = getOfferState(now);

  if (state === "before") {
    const days = getOfferDayCount(now);
    return `Year-end offer opens 1 December, in ${days} ${days === 1 ? "day" : "days"}`;
  }

  if (state === "ended") {
    return "This offer has ended. Ask us about current offers.";
  }

  const days = getOfferDayCount(now);
  return `Year-end offer is on until 31 December, ${days} ${days === 1 ? "day" : "days"} left`;
}

export function getOfferStartsAtMs(): number {
  return STARTS_MS;
}

export function getOfferEndsAtMs(): number {
  return ENDS_MS;
}

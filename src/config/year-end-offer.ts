export const OFFER_ID = "year-end-2026" as const;

export const OFFER_STARTS_AT = "2026-12-01T00:00:00+05:30" as const;
export const OFFER_ENDS_AT = "2026-12-31T23:59:59+05:30" as const;

export const OFFER_ROBOTS = {
  index: false,
  follow: false,
} as const;

export type OfferState = "before" | "live" | "ended";

const STARTS_MS = Date.parse(OFFER_STARTS_AT);
const ENDS_MS = Date.parse(OFFER_ENDS_AT);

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

export function getOfferStartsAtMs(): number {
  return STARTS_MS;
}

export function getOfferEndsAtMs(): number {
  return ENDS_MS;
}

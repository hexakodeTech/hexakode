"use client";

import { useSyncExternalStore } from "react";
import { getOfferState, type OfferState } from "@/config/year-end-offer";

const emptySubscribe = () => () => {};

/**
 * Evaluates offer state on the client after hydration so cached HTML never serves stale promo state.
 * Returns null during SSR/before hydration.
 */
export function useOfferState(): OfferState | null {
  return useSyncExternalStore(
    emptySubscribe,
    () => getOfferState(new Date()),
    () => null
  );
}

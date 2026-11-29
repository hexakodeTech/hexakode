"use client";

import { useSyncExternalStore } from "react";
import {
  getOfferEndsAtMs,
  getOfferStartsAtMs,
  getOfferState,
} from "@/config/year-end-offer";

const MS_PER_DAY = 86_400_000;
const emptySubscribe = () => () => {};

function formatOfferStatus(now: Date): string {
  const state = getOfferState(now);
  const nowMs = now.getTime();

  if (state === "before") {
    const toStart = Math.max(1, Math.ceil((getOfferStartsAtMs() - nowMs) / MS_PER_DAY));
    return `Year-end offer opens 1 December, in ${toStart} ${toStart === 1 ? "day" : "days"}`;
  }

  if (state === "ended") {
    return "This offer has ended. Ask us about current offers.";
  }

  const toEnd = Math.max(1, Math.ceil((getOfferEndsAtMs() - nowMs) / MS_PER_DAY));
  return `Year-end offer is on, ${toEnd} ${toEnd === 1 ? "day" : "days"} left`;
}

export default function OfferStatus() {
  const statusText = useSyncExternalStore(
    emptySubscribe,
    () => formatOfferStatus(new Date()),
    () => "Year-end offer — December 2026"
  );

  return (
    <div
      className="offer-pill"
      style={{ background: "#fff", border: "1px solid #BFE3F3" }}
    >
      <span>{statusText}</span>
    </div>
  );
}

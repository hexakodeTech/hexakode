"use client";

import { useSyncExternalStore } from "react";

const MS_PER_DAY = 86_400_000;
const emptySubscribe = () => () => {};

function computeOfferStatus(now: Date): string {
  const start = new Date(2026, 11, 1); // 1 December 2026
  const end = new Date(2027, 0, 1); // 1 January 2027

  if (now < start) {
    const toStart = Math.max(1, Math.ceil((start.getTime() - now.getTime()) / MS_PER_DAY));
    return `Opens 1 December, in ${toStart} ${toStart === 1 ? "day" : "days"}`;
  }

  if (now >= end) {
    return "This offer has ended. Ask us about current offers.";
  }

  const toEnd = Math.max(1, Math.ceil((end.getTime() - now.getTime()) / MS_PER_DAY));
  return `Year-end offer is on, ${toEnd} ${toEnd === 1 ? "day" : "days"} left`;
}

export default function OfferStatus() {
  const statusText = useSyncExternalStore(
    emptySubscribe,
    () => computeOfferStatus(new Date()),
    () => "Year-end offer — December 2026"
  );

  return (
    <div className="inline-flex items-center gap-[14px] self-start rounded-full border border-[rgba(244,184,96,0.45)] bg-[rgba(8,30,40,0.88)] py-2 pl-4 pr-[18px] text-[14px] text-[#F7DDB0]">
      <span
        aria-hidden="true"
        className="offer-pulse block h-2.5 w-2.5 shrink-0 rounded-full bg-[#F4B860]"
      />
      <span>{statusText}</span>
    </div>
  );
}

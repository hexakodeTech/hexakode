"use client";

import { useSyncExternalStore } from "react";
import { formatOfferStatusText } from "@/config/year-end-offer";

const emptySubscribe = () => () => {};

export default function OfferStatus() {
  const statusText = useSyncExternalStore(
    emptySubscribe,
    () => formatOfferStatusText(new Date()),
    () => "Year-end offer — December 2026"
  );

  return (
    <div
      className="offer-pill"
      style={{
        background: "#E3F3FB",
        color: "#0A5F8E",
        border: "1px solid #9CD3EA",
      }}
    >
      <span
        aria-hidden="true"
        className="block h-2 w-2 shrink-0 rounded-full bg-[#0B93CB]"
      />
      <span>{statusText}</span>
    </div>
  );
}

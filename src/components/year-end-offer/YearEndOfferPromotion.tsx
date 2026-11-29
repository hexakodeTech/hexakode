"use client";

import dynamic from "next/dynamic";
import { useOfferState } from "@/lib/year-end-offer/useOfferState";

const YearEndOfferPopup = dynamic(() => import("./YearEndOfferPopup"), {
  ssr: false,
});

export default function YearEndOfferPromotion() {
  const offerState = useOfferState();

  if (offerState !== "live") {
    return null;
  }

  return <YearEndOfferPopup />;
}

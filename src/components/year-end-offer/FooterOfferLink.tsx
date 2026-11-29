"use client";

import React from "react";
import Link from "next/link";
import { useOfferState } from "@/lib/year-end-offer/useOfferState";
import { buildOfferHref } from "@/lib/year-end-offer/utm";
import { trackOfferNavClick } from "@/lib/year-end-offer/analytics";

export default function FooterOfferLink() {
  const offerState = useOfferState();

  if (offerState !== "live") {
    return null;
  }

  return (
    <li>
      <Link
        href={buildOfferHref()}
        onClick={() => trackOfferNavClick("footer")}
        className="inline-flex items-center gap-2 text-slate-300 transition-colors duration-300 hover:text-white"
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F4B860]"
        />
        <span>Year-End Offer</span>
      </Link>
    </li>
  );
}

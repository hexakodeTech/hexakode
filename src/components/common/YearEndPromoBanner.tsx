"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ArrowRight } from "lucide-react";
import { useOfferState } from "@/lib/year-end-offer/useOfferState";
import { buildOfferHref } from "@/lib/year-end-offer/utm";
import {
  trackOfferBarClick,
  trackOfferBarDismiss,
  trackOfferBarView,
} from "@/lib/year-end-offer/analytics";

const DISMISS_KEY = "hexakode_yearend_2026_dismissed";
const emptySubscribe = () => () => {};

function isSessionDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export default function YearEndPromoBanner() {
  const pathname = usePathname();
  const offerState = useOfferState();
  const [dismissed, setDismissed] = useState(false);
  const trackedViewRef = useRef(false);

  const sessionDismissed = useSyncExternalStore(
    emptySubscribe,
    isSessionDismissed,
    () => true
  );

  const isVisible =
    offerState === "live" &&
    !dismissed &&
    !sessionDismissed &&
    !pathname.startsWith("/year-end-offer") &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/studio");

  useEffect(() => {
    if (isVisible && !trackedViewRef.current) {
      trackedViewRef.current = true;
      trackOfferBarView();
    }
  }, [isVisible]);

  if (!isVisible) {
    return null;
  }

  const dismiss = () => {
    setDismissed(true);
    trackOfferBarDismiss();
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <div
      className="w-full border-b border-[#12315C] text-[#E8F1FA]"
      style={{ background: "linear-gradient(135deg, #0A1B33, #0B2C57)" }}
    >
      <div className="mx-auto flex max-w-container-max items-center justify-between gap-2 px-3 py-1 text-xs sm:px-6 sm:text-sm md:px-margin-desktop">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          <span className="inline-flex items-center gap-2 font-medium text-white">
            <svg
              aria-hidden="true"
              width="14"
              height="16"
              viewBox="0 0 24 27"
              className="shrink-0"
            >
              <polygon
                points="12,1 22.5,7 22.5,20 12,26 1.5,20 1.5,7"
                fill="#0B93CB"
                stroke="#5CD6F2"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <span>Special year-end offers on websites and mobile apps.</span>
          </span>
          <Link
            href={buildOfferHref()}
            onClick={() => trackOfferBarClick()}
            className="inline-flex min-h-[30px] items-center gap-1 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#0A1B33] transition-colors hover:bg-[#EAF5FC] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#5CD6F2]"
          >
            <span>See the offer</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss year-end offer announcement"
          className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[#B9CBE0] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#5CD6F2]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

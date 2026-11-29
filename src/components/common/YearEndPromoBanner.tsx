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
    <div className="w-full border-b border-[rgba(127,227,224,0.2)] bg-[#061A23] text-[#E8F3F1]">
      <div className="mx-auto flex max-w-container-max items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 sm:text-sm md:px-margin-desktop">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          <span className="inline-flex items-center gap-2 font-medium text-[#F7DDB0]">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-[#F4B860]"
            />
            Year-End Offer
          </span>
          <span className="text-[#B6CDD1]">
            Special pricing on website launches, revivals &amp; mobile apps.
          </span>
          <Link
            href={buildOfferHref()}
            onClick={() => trackOfferBarClick()}
            className="inline-flex items-center gap-1 font-semibold text-[#7FE3E0] underline-offset-4 hover:text-[#F4B860] hover:underline"
          >
            <span>Request your quote</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss year-end offer announcement"
          className="shrink-0 cursor-pointer rounded-full p-1 text-[#9CB8BE] transition-colors hover:bg-white/10 hover:text-[#E8F3F1]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

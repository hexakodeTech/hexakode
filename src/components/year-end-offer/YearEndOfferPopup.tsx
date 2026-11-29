"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useOfferState } from "@/lib/year-end-offer/useOfferState";
import {
  canShowOfferPopup,
  markPopupConverted,
  markPopupDismissed,
  markPopupShownInSession,
} from "@/lib/year-end-offer/popup";
import {
  trackOfferPopupCtaClick,
  trackOfferPopupDismiss,
  trackOfferPopupView,
} from "@/lib/year-end-offer/analytics";
import { buildOfferHref } from "@/lib/year-end-offer/utm";

const EXCLUDED_PREFIXES = [
  "/year-end-offer",
  "/admin",
  "/studio",
  "/privacy-policy",
  "/terms-of-service",
  "/cookie-policy",
  "/contact",
];

function isAnotherOverlayOpen(): boolean {
  if (typeof document === "undefined") return false;
  if (document.getElementById("mobile-navigation-drawer")) return true;
  if (document.querySelector('[role="dialog"][aria-modal="true"]')) return true;
  if (document.querySelector("[data-cookie-banner]")) return true;
  return false;
}

export default function YearEndOfferPopup() {
  const pathname = usePathname();
  const offerState = useOfferState();
  const [open, setOpen] = useState(false);

  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const triggeredRef = useRef(false);

  const isExcluded = EXCLUDED_PREFIXES.some((p) => pathname.startsWith(p));

  const tryOpen = useCallback(() => {
    if (triggeredRef.current) return;
    if (offerState !== "live" || isExcluded) return;
    if (isAnotherOverlayOpen()) return;
    if (!canShowOfferPopup(window.localStorage, window.sessionStorage, Date.now())) {
      return;
    }

    triggeredRef.current = true;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    markPopupShownInSession(window.sessionStorage);
    setOpen(true);
    trackOfferPopupView();
  }, [offerState, isExcluded]);

  // Triggers: 8s delay, 40% scroll, or desktop exit-intent
  useEffect(() => {
    if (offerState !== "live" || isExcluded) return;
    if (typeof window === "undefined") return;
    if (!canShowOfferPopup(window.localStorage, window.sessionStorage, Date.now())) {
      return;
    }

    const timer = window.setTimeout(() => {
      tryOpen();
    }, 8000);

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= 0.4) {
        tryOpen();
      }
    };

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && window.innerWidth >= 1024) {
        tryOpen();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [offerState, isExcluded, tryOpen]);

  const handleDismiss = useCallback(() => {
    setOpen(false);
    markPopupDismissed(window.localStorage, window.sessionStorage, Date.now());
    trackOfferPopupDismiss();
  }, []);

  const handleCtaClick = useCallback(() => {
    setOpen(false);
    markPopupConverted(window.localStorage, window.sessionStorage);
    trackOfferPopupCtaClick();
  }, []);

  // Scroll lock, focus management, Escape & focus trap
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleDismiss();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open, handleDismiss]);

  if (!open || offerState !== "live" || isExcluded) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-[#0A1B33]/60 p-4 backdrop-blur-sm motion-safe:animate-[popup-fade-in_0.2s_ease-out_forwards]"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="relative w-full max-w-[460px] rounded-[24px] border border-[#DCE8F2] bg-white p-7 text-[#0A1B33] shadow-[0_24px_48px_-16px_rgba(10,27,51,0.32)] motion-safe:animate-[popup-scale-up_0.2s_cubic-bezier(0.16,1,0.3,1)_forwards]"
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={handleDismiss}
          aria-label="Close year-end offer dialog"
          className="absolute top-3 right-3 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[#5B6B80] transition-colors hover:bg-[#EAF5FC] hover:text-[#0A1B33] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0A74AD]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <svg
            aria-hidden="true"
            width="36"
            height="36"
            viewBox="-100 -100 200 200"
            className="shrink-0"
          >
            <polygon
              points="0,-54 46.8,-27 46.8,27 0,54 -46.8,27 -46.8,-27"
              fill="#0B93CB"
            />
            <polygon
              points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15"
              fill="none"
              stroke="#fff"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <polygon
              transform="translate(56 -32)"
              points="0,-24 20.8,-12 20.8,12 0,24 -20.8,12 -20.8,-12"
              fill="#EAF5FC"
              stroke="#0B93CB"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <span className="inline-flex items-center rounded-full bg-[#E3F3FB] px-3 py-1 text-xs font-medium text-[#0A5F8E]">
            Year-End Offer
          </span>
        </div>

        <h2
          id={titleId}
          className="m-0 pr-8 text-[26px] leading-[1.18] font-semibold tracking-[-0.025em] text-[#0A1B33]"
        >
          Your business deserves a digital upgrade.
        </h2>

        <p id={descId} className="mt-3 mb-6 text-[15px] leading-[1.6] text-[#44556B]">
          Special year-end offers on websites and mobile apps, available through 31
          December.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={buildOfferHref()}
            onClick={handleCtaClick}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#0A1B33] px-6 text-[15px] font-medium text-white transition-colors hover:bg-[#14335A] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0A74AD]"
          >
            See the offer
          </Link>

          <button
            type="button"
            onClick={handleDismiss}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full border border-[#BFD2E2] bg-transparent px-5 text-[15px] font-medium text-[#0A1B33] transition-colors hover:bg-[#EAF5FC] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0A74AD]"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}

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
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-[#031016]/75 p-4 backdrop-blur-sm motion-safe:animate-[popup-fade-in_0.2s_ease-out_forwards]"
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
        className="relative w-full max-w-[460px] rounded-[22px] border border-[rgba(127,227,224,0.28)] bg-[#061A23] p-7 text-[#E8F3F1] shadow-2xl motion-safe:animate-[popup-scale-up_0.2s_cubic-bezier(0.16,1,0.3,1)_forwards]"
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={handleDismiss}
          aria-label="Close year-end offer dialog"
          className="absolute top-3 right-3 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[#9CB8BE] transition-colors hover:bg-white/10 hover:text-[#E8F3F1] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#F4B860]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[rgba(244,184,96,0.45)] bg-[rgba(8,30,40,0.9)] px-3 py-1 text-xs font-medium text-[#F7DDB0]">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#F4B860]" />
          Year-End Offer
        </div>

        <h2
          id={titleId}
          className="m-0 pr-8 text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-[#E8F3F1]"
        >
          Your business deserves a digital upgrade.
        </h2>

        <p id={descId} className="mt-3 mb-6 text-[15px] leading-[1.6] text-[#B6CDD1]">
          Special year-end offers on websites and mobile apps, available through 31
          December.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={buildOfferHref()}
            onClick={handleCtaClick}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#F4B860] px-6 text-[15px] font-semibold text-[#1A1206] transition-colors hover:bg-[#FFC978] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#F4B860]"
          >
            See the offer
          </Link>

          <button
            type="button"
            onClick={handleDismiss}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full border border-[rgba(127,227,224,0.35)] bg-transparent px-5 text-[15px] font-medium text-[#E8F3F1] transition-colors hover:bg-[rgba(127,227,224,0.12)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#F4B860]"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}

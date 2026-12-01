"use client";

import { useEffect, useRef } from "react";
import {
  trackOfferPageView,
  trackOfferSectionView,
} from "@/lib/year-end-offer/analytics";

type SectionId = "hero" | "services" | "process" | "principles" | "work" | "quote";

export default function OfferPageTracker() {
  const seenSectionsRef = useRef<Set<SectionId>>(new Set());

  useEffect(() => {
    trackOfferPageView();

    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute("data-offer-section") as SectionId | null;
          if (id && !seenSectionsRef.current.has(id)) {
            seenSectionsRef.current.add(id);
            trackOfferSectionView(id);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2 }
    );

    const elements = document.querySelectorAll("[data-offer-section]");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return null;
}

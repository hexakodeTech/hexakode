"use client";

import { useLayoutEffect } from "react";
import { initOfferArrive } from "@/lib/year-end-offer/arrive";

export default function OfferArrive() {
  useLayoutEffect(() => {
    const root = document.getElementById("offer-root");
    if (!root) return;
    return initOfferArrive(root);
  }, []);

  return null;
}

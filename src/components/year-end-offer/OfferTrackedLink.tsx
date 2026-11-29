"use client";

import React from "react";
import { sendGAEvent } from "@/lib/analytics";
import { OFFER_ID } from "@/config/year-end-offer";

interface OfferTrackedLinkProps {
  href: string;
  eventName: string;
  parameters?: Record<string, string>;
  className?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

export default function OfferTrackedLink({
  href,
  eventName,
  parameters,
  className,
  target,
  rel,
  ariaLabel,
  children,
}: OfferTrackedLinkProps) {
  return (
    <a
      href={href}
      target={target}
      rel={rel}
      aria-label={ariaLabel}
      className={className}
      onClick={() =>
        sendGAEvent(eventName, {
          offer_id: OFFER_ID,
          ...parameters,
        })
      }
    >
      {children}
    </a>
  );
}

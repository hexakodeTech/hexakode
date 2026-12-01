"use client";

import { sendGAEvent } from "@/lib/analytics";
import { OFFER_ID } from "@/config/year-end-offer";

declare global {
  interface Window {
    clarity?: (command: string, ...args: string[]) => void;
  }
}

function trackOfferGA(eventName: string, params?: Record<string, unknown>) {
  sendGAEvent(eventName, {
    offer_id: OFFER_ID,
    ...params,
  });
}

export function trackOfferBarView() {
  trackOfferGA("offer_bar_view");
}

export function trackOfferBarClick() {
  trackOfferGA("offer_bar_click");
}

export function trackOfferBarDismiss() {
  trackOfferGA("offer_bar_dismiss");
}

export function trackOfferNavClick(placement: "desktop_nav" | "mobile_menu" | "footer") {
  trackOfferGA("offer_nav_click", { placement });
}

export function trackOfferPopupView() {
  trackOfferGA("offer_popup_view");
}

export function trackOfferPopupCtaClick() {
  trackOfferGA("offer_popup_cta_click");
  if (typeof window !== "undefined" && typeof window.clarity === "function") {
    window.clarity("event", "popup_cta_click");
  }
}

export function trackOfferPopupDismiss() {
  trackOfferGA("offer_popup_dismiss");
}

export function trackOfferPageView() {
  trackOfferGA("offer_page_view");
  if (typeof window !== "undefined" && typeof window.clarity === "function") {
    window.clarity("set", "offer", OFFER_ID);
  }
}

export function trackOfferSectionView(
  section: "hero" | "services" | "process" | "principles" | "work" | "quote"
) {
  trackOfferGA("offer_section_view", { section });
}

export function trackOfferCtaClick(placement: string) {
  trackOfferGA("offer_cta_click", { placement });
}

export function trackOfferBridgeClick(targetSection: string) {
  trackOfferGA("offer_bridge_click", { target_section: targetSection });
}

export function trackOfferWhatsappClick() {
  trackOfferGA("offer_whatsapp_click");
}

export function trackOfferPhoneClick() {
  trackOfferGA("offer_phone_click");
}

export function trackOfferEmailClick() {
  trackOfferGA("offer_email_click");
}

export function trackOfferFormStart() {
  trackOfferGA("offer_form_start");
}

export function trackOfferFormError(field: "name" | "phone" | "email" | "submit") {
  trackOfferGA("offer_form_error", { field });
}

export function trackOfferFormSubmit(serviceInterest: string) {
  trackOfferGA("offer_form_submit", { service_interest: serviceInterest });
}

export function trackOfferLeadSuccess(
  serviceInterest: string,
  utm?: { utm_source?: string; utm_campaign?: string }
) {
  sendGAEvent("generate_lead", {
    form_name: "year_end_offer",
    source: "year-end-offer",
    service_interest: serviceInterest,
    offer_id: OFFER_ID,
    ...(utm?.utm_source ? { utm_source: utm.utm_source } : {}),
    ...(utm?.utm_campaign ? { utm_campaign: utm.utm_campaign } : {}),
  });
  if (typeof window !== "undefined" && typeof window.clarity === "function") {
    window.clarity("event", "lead");
  }
}

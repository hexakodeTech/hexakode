"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { submitYearEndOfferAction } from "@/lib/enquiries/actions";
import { useOfferState } from "@/lib/year-end-offer/useOfferState";
import {
  trackOfferFormError,
  trackOfferFormStart,
  trackOfferFormSubmit,
  trackOfferLeadSuccess,
} from "@/lib/year-end-offer/analytics";

const SERVICE_OPTIONS = ["Website", "Mobile app", "Both"] as const;
type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export default function OfferForm() {
  const offerState = useOfferState();

  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState<ServiceOption>("Website");
  const [note, setNote] = useState("");
  const [botField, setBotField] = useState("");

  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errName, setErrName] = useState("");
  const [errPhone, setErrPhone] = useState("");
  const [serverError, setServerError] = useState("");
  const startedRef = useRef(false);

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackOfferFormStart();
    }
  };

  const reset = () => {
    setName("");
    setBusiness("");
    setPhone("");
    setService("Website");
    setNote("");
    setBotField("");
    setDone(false);
    setErrName("");
    setErrPhone("");
    setServerError("");
    startedRef.current = false;
  };

  if (offerState === "ended") {
    return (
      <div className="flex flex-col gap-4 py-2">
        <h3 className="m-0 text-[26px] font-semibold">This offer has ended</h3>
        <p className="m-0 text-[#B6CDD1]">
          The December year-end offer is closed, but we are happy to talk about your
          project and share our current pricing.
        </p>
        <Link
          href="/contact"
          className="offer-btn offer-btn-amber mt-1 inline-flex min-h-[54px] self-start items-center justify-center rounded-full bg-[#F4B860] px-[30px] text-[17px] font-semibold text-[#1A1206]"
        >
          Contact us
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;

    const nextErrName = name.trim() ? "" : "Enter your name so we know who to reply to.";
    const digits = phone.replace(/\D/g, "");
    const nextErrPhone =
      digits.length >= 10
        ? ""
        : "Enter a phone or WhatsApp number with at least 10 digits.";

    setErrName(nextErrName);
    setErrPhone(nextErrPhone);
    setServerError("");

    if (nextErrName) {
      trackOfferFormError("name");
    }
    if (nextErrPhone) {
      trackOfferFormError("phone");
    }
    if (nextErrName || nextErrPhone) return;

    trackOfferFormSubmit(service);
    setBusy(true);
    try {
      const result = await submitYearEndOfferAction({
        name: name.trim(),
        business: business.trim() || null,
        phone: phone.trim(),
        service,
        note: note.trim() || null,
        botField: botField || null,
      });

      if (!result.success) {
        trackOfferFormError("submit");
        setServerError(
          result.error || "Could not send your request right now. Please try again."
        );
        return;
      }

      trackOfferLeadSuccess(service);
      setDone(true);
    } catch {
      trackOfferFormError("submit");
      setServerError(
        "Network error while sending your request. Please check your connection and try again."
      );
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div role="status" className="flex flex-col gap-[14px] py-2">
        <svg
          aria-hidden="true"
          width={44}
          height={44}
          viewBox="0 0 44 44"
          fill="none"
          stroke="#7FE3E0"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx={22} cy={22} r={18} />
          <path d="M14 22.5l6 6 11-12" />
        </svg>
        <h3 className="m-0 text-[26px] font-semibold">Request sent</h3>
        <p className="m-0 text-[#B6CDD1]">
          Thank you. We will reply on WhatsApp or email to plan your customised quote.
        </p>
        <button
          type="button"
          onClick={reset}
          className="offer-btn offer-btn-ghost mt-1 min-h-[48px] self-start rounded-full border border-[rgba(127,227,224,0.45)] bg-transparent px-[22px] text-[16px] text-[#E8F3F1]"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
      {/* Honeypot field for spam bots */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="f-website-url">Website</label>
        <input
          id="f-website-url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={botField}
          onChange={(e) => setBotField(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-name" className="text-[15px] font-medium">
          Your name
        </label>
        <input
          id="f-name"
          type="text"
          autoComplete="name"
          placeholder="Full name"
          value={name}
          onFocus={markStarted}
          onChange={(e) => {
            setName(e.target.value);
            if (errName) setErrName("");
          }}
          aria-invalid={errName ? "true" : "false"}
          aria-describedby={errName ? "f-name-err" : undefined}
          className="offer-field"
        />
        {errName && (
          <p id="f-name-err" className="m-0 text-[14px] text-[#FFB4A6]">
            {errName}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-biz" className="text-[15px] font-medium">
          Business name
        </label>
        <input
          id="f-biz"
          type="text"
          autoComplete="organization"
          placeholder="Optional"
          value={business}
          onFocus={markStarted}
          onChange={(e) => setBusiness(e.target.value)}
          className="offer-field"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-phone" className="text-[15px] font-medium">
          Phone or WhatsApp number
        </label>
        <input
          id="f-phone"
          type="tel"
          autoComplete="tel"
          placeholder="+91"
          value={phone}
          onFocus={markStarted}
          onChange={(e) => {
            setPhone(e.target.value);
            if (errPhone) setErrPhone("");
          }}
          aria-invalid={errPhone ? "true" : "false"}
          aria-describedby={errPhone ? "f-phone-err" : undefined}
          className="offer-field"
        />
        {errPhone && (
          <p id="f-phone-err" className="m-0 text-[14px] text-[#FFB4A6]">
            {errPhone}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span id="f-type" className="text-[15px] font-medium">
          What do you need?
        </span>
        <div role="group" aria-labelledby="f-type" className="flex flex-wrap gap-2.5">
          {SERVICE_OPTIONS.map((label) => {
            const selected = service === label;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  markStarted();
                  setService(label);
                }}
                className={
                  selected
                    ? "offer-btn min-h-[44px] rounded-full border border-[#7FE3E0] bg-[#7FE3E0] px-5 text-[16px] font-semibold text-[#05222B]"
                    : "offer-btn min-h-[44px] rounded-full border border-[#2F5C6B] bg-transparent px-5 text-[16px] font-normal text-[#E8F3F1]"
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-note" className="text-[15px] font-medium">
          Anything we should know?
        </label>
        <textarea
          id="f-note"
          rows={3}
          placeholder="Optional"
          value={note}
          onFocus={markStarted}
          onChange={(e) => setNote(e.target.value)}
          className="offer-field resize-y"
        />
      </div>

      {serverError && (
        <p role="alert" className="m-0 text-[14px] text-[#FFB4A6]">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        aria-busy={busy}
        disabled={busy}
        className="offer-btn offer-btn-amber min-h-[54px] min-w-[220px] self-start rounded-full border-0 bg-[#F4B860] px-[30px] text-[17px] font-semibold text-[#1A1206] disabled:opacity-80"
      >
        {busy ? "Sending…" : "Request your quote"}
      </button>

      <p className="m-0 text-[14px] text-[#9CB8BE]">
        Offer applies to eligible website and mobile app projects. Final pricing depends on
        scope. Domain, hosting and third-party services are listed separately in your quote.
      </p>
    </form>
  );
}

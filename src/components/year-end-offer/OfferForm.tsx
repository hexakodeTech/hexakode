"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { submitYearEndOfferAction } from "@/lib/enquiries/actions";
import { useOfferState } from "@/lib/year-end-offer/useOfferState";
import {
  trackOfferFormError,
  trackOfferFormStart,
  trackOfferFormSubmit,
  trackOfferLeadSuccess,
  trackOfferWhatsappClick,
} from "@/lib/year-end-offer/analytics";
import { WHATSAPP_URL } from "@/constants/contact";
import {
  captureAndLoadSessionUtm,
  type UtmParams,
} from "@/lib/year-end-offer/utm";

const SERVICE_OPTIONS = ["Website", "Mobile app", "Both", "Not sure yet"] as const;
type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export default function OfferForm() {
  const offerState = useOfferState();

  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState<ServiceOption>("Not sure yet");
  const [note, setNote] = useState("");
  const [botField, setBotField] = useState("");

  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errName, setErrName] = useState("");
  const [errPhone, setErrPhone] = useState("");
  const [errEmail, setErrEmail] = useState("");
  const [showErrorSummary, setShowErrorSummary] = useState(false);
  const [serverError, setServerError] = useState(false);

  const startedRef = useRef(false);
  const utmRef = useRef<UtmParams>({});
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const sentTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    utmRef.current = captureAndLoadSessionUtm(
      window.location.search,
      window.sessionStorage
    );
  }, []);

  useEffect(() => {
    if (done) {
      sentTitleRef.current?.focus();
    }
  }, [done]);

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
    setEmail("");
    setService("Not sure yet");
    setNote("");
    setBotField("");
    setDone(false);
    setErrName("");
    setErrPhone("");
    setErrEmail("");
    setShowErrorSummary(false);
    setServerError(false);
    startedRef.current = false;
  };

  if (offerState === "ended") {
    return (
      <div role="status" className="flex flex-col gap-4 py-2">
        <h3 className="m-0 text-[26px] font-semibold text-[#0A1B33]">
          This offer has ended
        </h3>
        <p className="m-0 text-[#44556B]">
          You can still ask us for a quote. Tell us what you need and we will share
          our current offers.
        </p>
        <Link
          href="/contact"
          className="offer-btn offer-btn-dark mt-1 inline-flex min-h-[52px] self-start items-center justify-center rounded-full px-7 text-[16px] font-medium"
        >
          Contact us
        </Link>
      </div>
    );
  }

  const submitRequest = async () => {
    if (busy) return;

    const nextErrName = name.trim()
      ? ""
      : "Enter your name so we know who to reply to.";
    const digits = phone.replace(/\D/g, "");
    const trimmedEmail = email.trim();

    let nextErrPhone = "";
    let nextErrEmail = "";

    if (digits.length > 0 && digits.length < 10) {
      nextErrPhone = "Enter a phone number with at least 10 digits.";
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrEmail = "Enter an email like name@company.com.";
    }
    if (digits.length === 0 && !trimmedEmail) {
      nextErrPhone = "Add a phone number or an email so we can reply.";
    }

    setErrName(nextErrName);
    setErrPhone(nextErrPhone);
    setErrEmail(nextErrEmail);
    setServerError(false);

    if (nextErrName) trackOfferFormError("name");
    if (nextErrPhone) trackOfferFormError("phone");
    if (nextErrEmail) trackOfferFormError("email");

    if (nextErrName || nextErrPhone || nextErrEmail) {
      setShowErrorSummary(true);
      if (nextErrName) {
        nameInputRef.current?.focus();
      } else if (nextErrPhone) {
        phoneInputRef.current?.focus();
      } else if (nextErrEmail) {
        emailInputRef.current?.focus();
      }
      return;
    }

    setShowErrorSummary(false);
    trackOfferFormSubmit(service);
    setBusy(true);
    try {
      const currentUtm = captureAndLoadSessionUtm(
        window.location.search,
        window.sessionStorage
      );
      const activeUtm =
        Object.keys(currentUtm).length > 0 ? currentUtm : utmRef.current;

      const result = await submitYearEndOfferAction({
        name: name.trim(),
        business: business.trim() || null,
        phone: phone.trim() || null,
        email: trimmedEmail || null,
        service,
        note: note.trim() || null,
        utm: activeUtm,
        botField,
      });

      if (!result.success) {
        trackOfferFormError("submit");
        setServerError(true);
        return;
      }

      trackOfferLeadSuccess(service, {
        utm_source: activeUtm.utm_source,
        utm_campaign: activeUtm.utm_campaign,
      });
      setDone(true);
    } catch {
      trackOfferFormError("submit");
      setServerError(true);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitRequest();
  };

  if (done) {
    return (
      <div
        role="status"
        aria-live="polite"
        data-clarity-mask="true"
        className="flex flex-col gap-[14px] py-2"
      >
        <svg
          aria-hidden="true"
          width="44"
          height="44"
          viewBox="0 0 44 44"
          fill="none"
          stroke="#0A74AD"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="22" cy="22" r="18" />
          <path d="M14 22.5l6 6 11-12" />
        </svg>
        <h3
          ref={sentTitleRef}
          id="sent-title"
          tabIndex={-1}
          className="m-0 text-[26px] font-semibold text-[#0A1B33] outline-none"
        >
          Request sent
        </h3>
        <p className="m-0 text-[#44556B]">
          Thank you. We will reply using the details you gave to plan your
          customised quote.
        </p>
        <p className="m-0 text-[#44556B]">
          Want a quicker answer?{" "}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackOfferWhatsappClick()}
            className="font-semibold text-[#0A74AD] underline underline-offset-4"
          >
            Message us on WhatsApp.
          </a>
        </p>
        <button
          type="button"
          onClick={reset}
          className="offer-btn offer-btn-line inline-flex min-h-[48px] self-start items-center justify-center rounded-full px-[22px] text-[16px]"
        >
          Send another request
        </button>
      </div>
    );
  }

  const hasAnyFieldError = Boolean(errName || errPhone || errEmail);

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-clarity-mask="true"
      className="flex flex-col gap-[18px]"
    >
      <div aria-hidden="true" className="hidden">
        <label htmlFor="f-website-url">Website</label>
        <input
          id="f-website-url"
          name="botField"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={botField}
          onChange={(e) => setBotField(e.target.value)}
        />
      </div>

      {showErrorSummary && hasAnyFieldError ? (
        <div
          id="err-summary"
          role="alert"
          className="rounded-[12px] bg-[#FDECEA] px-4 py-3 text-[14px] font-medium text-[#8C1D18]"
        >
          Check the fields marked below, then send again.
        </div>
      ) : null}

      <div className="flex flex-col gap-[6px]">
        <label htmlFor="f-name" className="text-[15px] font-medium text-[#0A1B33]">
          Your name (required)
        </label>
        <input
          ref={nameInputRef}
          id="f-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Full name"
          value={name}
          onFocus={markStarted}
          onChange={(e) => {
            markStarted();
            setName(e.target.value);
            if (errName) setErrName("");
          }}
          aria-invalid={errName ? "true" : "false"}
          aria-describedby={errName ? "f-name-err" : undefined}
          className="offer-field"
        />
        {errName ? (
          <p id="f-name-err" className="m-0 text-[14px] text-[#B3261E]">
            {errName}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-[6px]">
        <label htmlFor="f-biz" className="text-[15px] font-medium text-[#0A1B33]">
          Business name
        </label>
        <input
          id="f-biz"
          name="business"
          type="text"
          autoComplete="organization"
          placeholder="Optional"
          value={business}
          onFocus={markStarted}
          onChange={(e) => {
            markStarted();
            setBusiness(e.target.value);
          }}
          className="offer-field"
        />
      </div>

      <fieldset className="m-0 flex flex-col gap-[14px] border-0 p-0">
        <legend className="mb-1 text-[15px] font-medium text-[#0A1B33]">
          How can we reach you? (add at least one)
        </legend>

        <div className="flex flex-col gap-[6px]">
          <label htmlFor="f-phone" className="text-[15px] font-medium text-[#0A1B33]">
            Phone or WhatsApp number
          </label>
          <input
            ref={phoneInputRef}
            id="f-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91"
            value={phone}
            onFocus={markStarted}
            onChange={(e) => {
              markStarted();
              setPhone(e.target.value);
              if (errPhone) setErrPhone("");
            }}
            aria-invalid={errPhone ? "true" : "false"}
            aria-describedby={errPhone ? "f-phone-err" : undefined}
            className="offer-field"
          />
          {errPhone ? (
            <p id="f-phone-err" className="m-0 text-[14px] text-[#B3261E]">
              {errPhone}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-[6px]">
          <label htmlFor="f-email" className="text-[15px] font-medium text-[#0A1B33]">
            Email
          </label>
          <input
            ref={emailInputRef}
            id="f-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            value={email}
            onFocus={markStarted}
            onChange={(e) => {
              markStarted();
              setEmail(e.target.value);
              if (errEmail) setErrEmail("");
              if (errPhone === "Add a phone number or an email so we can reply.") {
                setErrPhone("");
              }
            }}
            aria-invalid={errEmail ? "true" : "false"}
            aria-describedby={errEmail ? "f-email-err" : undefined}
            className="offer-field"
          />
          {errEmail ? (
            <p id="f-email-err" className="m-0 text-[14px] text-[#B3261E]">
              {errEmail}
            </p>
          ) : null}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <span id="f-type" className="text-[15px] font-medium text-[#0A1B33]">
          What do you need?
        </span>
        <div role="group" aria-labelledby="f-type" className="flex flex-wrap gap-[10px]">
          {SERVICE_OPTIONS.map((opt) => {
            const on = service === opt;
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  markStarted();
                  setService(opt);
                }}
                className="offer-btn offer-service-chip min-h-[44px] rounded-full px-5 text-[15px]"
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-[6px]">
        <label htmlFor="f-note" className="text-[15px] font-medium text-[#0A1B33]">
          Anything we should know?
        </label>
        <textarea
          id="f-note"
          name="note"
          rows={3}
          placeholder="Optional"
          value={note}
          onFocus={markStarted}
          onChange={(e) => {
            markStarted();
            setNote(e.target.value);
          }}
          className="offer-field resize-y"
        />
      </div>

      {serverError ? (
        <div
          role="alert"
          data-clarity-mask="true"
          className="flex flex-col gap-3 rounded-[12px] bg-[#FDECEA] p-4 text-[14px] text-[#8C1D18]"
        >
          <p className="m-0 font-medium">
            We could not send your request. Check your connection and try again, or
            message us on WhatsApp.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void submitRequest()}
              className="offer-btn offer-btn-dark inline-flex min-h-[44px] items-center justify-center rounded-full border-0 px-5 text-[14px] font-medium"
            >
              Try again
            </button>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOfferWhatsappClick()}
              className="offer-btn offer-btn-line inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-5 text-[14px] font-medium"
            >
              Message us on WhatsApp
            </a>
          </div>
        </div>
      ) : null}

      {busy ? (
        <p role="status" className="sr-only">
          Sending your request
        </p>
      ) : null}

      <button
        type="submit"
        aria-busy={busy}
        disabled={busy}
        className="offer-btn offer-btn-dark inline-flex min-h-[54px] min-w-[220px] self-start items-center justify-center rounded-full border-0 px-[30px] text-[16px] font-medium"
      >
        {busy ? "Sending…" : "Request your quote"}
      </button>

      <p className="m-0 text-[14px] text-[#5B6B80]">
        Offer applies to eligible website and mobile app projects. Final pricing depends on
        scope. Domain, hosting and third-party services are listed separately in your quote.
      </p>

      <p className="m-0 text-[14px] text-[#5B6B80]">
        We use your details only to reply to your enquiry. Read our{" "}
        <Link
          href="/privacy-policy"
          className="text-[#0A74AD] underline underline-offset-4"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}

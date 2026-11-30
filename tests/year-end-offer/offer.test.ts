import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import {
  formatOfferStatusText,
  getOfferDayCount,
  getOfferState,
} from "../../src/config/year-end-offer.ts";
import { selectFeaturedProjectsBySlugs } from "../../src/modules/portfolio/services/portfolio.helpers.ts";
import {
  canShowOfferPopup,
  markPopupConverted,
  markPopupDismissed,
  markPopupShownInSession,
  POPUP_DISMISS_DURATION_MS,
  type StorageLike,
} from "../../src/lib/year-end-offer/popup.ts";
import {
  sanitizeText,
  validateEnquiryInput,
  validateYearEndOfferInput,
} from "../../src/lib/enquiries/validation.ts";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

function createThrowingStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error("Storage blocked");
    },
    setItem: () => {
      throw new Error("Storage blocked");
    },
  };
}

describe("Year-End Offer Window (getOfferState)", () => {
  it("returns 'before' prior to 2026-12-01T00:00:00+05:30", () => {
    assert.equal(getOfferState(new Date("2026-11-30T23:59:59+05:30")), "before");
  });

  it("returns 'live' at exact start 2026-12-01T00:00:00+05:30", () => {
    assert.equal(getOfferState(new Date("2026-12-01T00:00:00+05:30")), "live");
  });

  it("returns 'live' during December", () => {
    assert.equal(getOfferState(new Date("2026-12-15T12:00:00+05:30")), "live");
  });

  it("returns 'live' at 23:59:59 IST on 31 December", () => {
    assert.equal(getOfferState(new Date("2026-12-31T23:59:59+05:30")), "live");
  });

  it("returns 'ended' at 00:00:00 IST on 1 January 2027", () => {
    assert.equal(getOfferState(new Date("2027-01-01T00:00:00+05:30")), "ended");
  });

  it("evaluates UTC / different timezone instants consistently against IST boundaries", () => {
    // 2026-11-30T18:29:59Z === 2026-11-30T23:59:59+05:30
    assert.equal(getOfferState(new Date("2026-11-30T18:29:59Z")), "before");
    // 2026-11-30T18:30:00Z === 2026-12-01T00:00:00+05:30
    assert.equal(getOfferState(new Date("2026-11-30T18:30:00Z")), "live");
    // 2026-12-31T18:30:00Z === 2027-01-01T00:00:00+05:30
    assert.equal(getOfferState(new Date("2026-12-31T18:30:00Z")), "ended");
  });
});

describe("Year-End Offer Popup Frequency", () => {
  it("shows once per session and resets in a new session", () => {
    const local = createMemoryStorage();
    const session = createMemoryStorage();
    const now = 1_796_000_000_000;

    assert.equal(canShowOfferPopup(local, session, now), true);
    markPopupShownInSession(session);
    assert.equal(canShowOfferPopup(local, session, now), false);

    const newSession = createMemoryStorage();
    assert.equal(canShowOfferPopup(local, newSession, now), true);
  });

  it("hides for 7 days after 'Maybe later' or close", () => {
    const local = createMemoryStorage();
    const now = 1_796_000_000_000;

    markPopupDismissed(local, createMemoryStorage(), now);
    assert.equal(
      canShowOfferPopup(local, createMemoryStorage(), now + POPUP_DISMISS_DURATION_MS - 1),
      false
    );
    assert.equal(
      canShowOfferPopup(local, createMemoryStorage(), now + POPUP_DISMISS_DURATION_MS),
      true
    );
  });

  it("hides permanently after clicking 'See the offer'", () => {
    const local = createMemoryStorage();
    const now = 1_796_000_000_000;

    markPopupConverted(local, createMemoryStorage());
    assert.equal(
      canShowOfferPopup(local, createMemoryStorage(), now + POPUP_DISMISS_DURATION_MS * 10),
      false
    );
  });

  it("handles blocked storage safely without throwing", () => {
    const blocked = createThrowingStorage();
    const now = 1_796_000_000_000;

    assert.doesNotThrow(() => {
      assert.equal(canShowOfferPopup(blocked, blocked, now), true);
      markPopupShownInSession(blocked);
      markPopupDismissed(blocked, blocked, now);
      markPopupConverted(blocked, blocked);
    });
  });
});

describe("Shared Enquiry Validation & Sanitization", () => {
  it("strips control characters and trims whitespace", () => {
    assert.equal(sanitizeText("  Hello\u0000\nWorld\u007F  "), "Hello  World");
  });

  it("validates year-end offer submissions", () => {
    const ok = validateYearEndOfferInput({
      name: "  Asha\u0007 Menon ",
      business: "  Malabar Crafts ",
      phone: "+91 95398 28694",
      service: "Website",
      note: "Need a site",
    });
    assert.equal(ok.success, true);
    if (ok.success) {
      assert.equal(ok.data.name, "Asha  Menon");
      assert.equal(ok.data.business, "Malabar Crafts");
    }

    const badPhone = validateYearEndOfferInput({
      name: "Asha",
      phone: "12345",
      service: "Website",
    });
    assert.equal(badPhone.success, false);

    const neitherPhoneNorEmail = validateYearEndOfferInput({
      name: "Asha",
      service: "Website",
    });
    assert.equal(neitherPhoneNorEmail.success, false);
    if (!neitherPhoneNorEmail.success) {
      assert.equal(
        neitherPhoneNorEmail.error.issues[0]?.message,
        "Add a phone number or an email so we can reply."
      );
    }

    const badOfferEmail = validateYearEndOfferInput({
      name: "Asha",
      email: "invalid-email",
      service: "Website",
    });
    assert.equal(badOfferEmail.success, false);
    if (!badOfferEmail.success) {
      assert.equal(
        badOfferEmail.error.issues[0]?.message,
        "Enter an email like name@company.com."
      );
    }

    const emailOnly = validateYearEndOfferInput({
      name: "Asha",
      email: "asha@example.com",
      service: "Mobile app",
    });
    assert.equal(emailOnly.success, true);
    if (emailOnly.success) {
      assert.equal(emailOnly.data.phone, null);
      assert.equal(emailOnly.data.email, "asha@example.com");
    }

    const phoneAndEmail = validateYearEndOfferInput({
      name: "Asha",
      phone: "+91 95398 28694",
      email: "asha@example.com",
      service: "Not sure yet",
    });
    assert.equal(phoneAndEmail.success, true);

    const nineDigits = validateYearEndOfferInput({
      name: "Asha",
      phone: "987654321",
      service: "Website",
    });
    assert.equal(nineDigits.success, false);
    if (!nineDigits.success) {
      assert.equal(
        nineDigits.error.issues[0]?.message,
        "Enter a phone number with at least 10 digits."
      );
    }
  });

  it("validates standard contact form submissions", () => {
    const ok = validateEnquiryInput({
      name: "Navaneeth",
      email: "navaneeth@example.com",
      service: "website-development",
      budget: "50k-100k",
      message: "Looking for a corporate website redesign.",
    });
    assert.equal(ok.success, true);

    const badEmail = validateEnquiryInput({
      name: "Navaneeth",
      email: "not-an-email",
      service: "website-development",
      budget: "50k-100k",
      message: "Looking for a corporate website redesign.",
    });
    assert.equal(badEmail.success, false);
  });
});

describe("TrackClick Single-Child & RSC Boundary Guard", () => {
  it("React.Children.only rejects multiple children and accepts a single element", () => {
    const single = React.createElement("a", { href: "#quote" }, "Quote");
    assert.equal(React.Children.only(single), single);

    const multiple = [
      React.createElement("a", { key: "1", href: "#a" }, "A"),
      React.createElement("a", { key: "2", href: "#b" }, "B"),
    ];
    assert.throws(() => React.Children.only(multiple));
  });

  it("does not invoke <TrackClick> directly from Server Components", () => {
    const offerPage = fs.readFileSync(
      path.resolve("src/app/year-end-offer/page.tsx"),
      "utf8"
    );
    assert.equal(offerPage.includes("<TrackClick"), false);
  });
});

describe("Year-End Offer Page Structure & Bridges", () => {
  it("contains all six section anchors, bridge links, and zero placeholder text", () => {
    const offerPage = fs.readFileSync(
      path.resolve("src/app/year-end-offer/page.tsx"),
      "utf8"
    );
    const offerForm = fs.readFileSync(
      path.resolve("src/components/year-end-offer/OfferForm.tsx"),
      "utf8"
    );
    const offerStatus = fs.readFileSync(
      path.resolve("src/components/year-end-offer/OfferStatus.tsx"),
      "utf8"
    );

    for (const id of ["top", "services", "process", "why", "work", "quote"]) {
      assert.equal(offerPage.includes(`id="${id}"`), true, `missing section id="${id}"`);
    }
    for (const href of ["#services", "#process", "#why", "#work", "#quote"]) {
      assert.equal(offerPage.includes(`href="${href}"`), true, `missing bridge href="${href}"`);
    }
    assert.equal(offerPage.includes('data-offer-section="principles"'), true);
    assert.equal(offerPage.includes("<Navbar />"), true);
    assert.equal(offerPage.includes("<Footer />"), true);
    assert.equal(offerPage.toLowerCase().includes("goes here"), false);
    assert.equal(offerForm.toLowerCase().includes("goes here"), false);
    assert.equal(offerStatus.toLowerCase().includes("goes here"), false);
  });

  it("renders ended, success, and form panels plus status text for before/live/ended", () => {
    const offerForm = fs.readFileSync(
      path.resolve("src/components/year-end-offer/OfferForm.tsx"),
      "utf8"
    );

    assert.equal(offerForm.includes("This offer has ended"), true);
    assert.equal(offerForm.includes("Request sent"), true);
    assert.equal(offerForm.includes("Request your quote"), true);
    assert.equal(offerForm.includes("Not sure yet"), true);

    assert.equal(
      formatOfferStatusText(new Date("2026-11-29T23:59:59+05:30")),
      "Year-end offer opens 1 December, in 2 days"
    );
    assert.equal(
      formatOfferStatusText(new Date("2026-11-30T00:00:00+05:30")),
      "Year-end offer opens 1 December, in 1 day"
    );
    assert.equal(
      formatOfferStatusText(new Date("2026-11-30T23:59:59+05:30")),
      "Year-end offer opens 1 December, in 1 day"
    );
    assert.equal(
      formatOfferStatusText(new Date("2026-12-01T00:00:00+05:30")),
      "Year-end offer is on until 31 December, 31 days left"
    );
    assert.equal(
      formatOfferStatusText(new Date("2026-12-31T23:59:59+05:30")),
      "Year-end offer is on until 31 December, 1 day left"
    );
    assert.equal(
      formatOfferStatusText(new Date("2027-01-01T00:00:00+05:30")),
      "This offer has ended. Ask us about current offers."
    );
    assert.equal(getOfferDayCount(new Date("2027-01-01T00:00:00+05:30")), 0);
  });

  it("keeps /year-end-offer noindex and excluded from sitemaps", () => {
    const config = fs.readFileSync(
      path.resolve("src/config/year-end-offer.ts"),
      "utf8"
    );
    const sitemap = fs.readFileSync(
      path.resolve("public/sitemap-0.xml"),
      "utf8"
    );
    assert.equal(config.includes("index: false"), true);
    assert.equal(config.includes("follow: false"), true);
    assert.equal(sitemap.includes("year-end-offer"), false);
  });
});

describe("Part A: Featured Portfolio Project Selection & Fallbacks", () => {
  it("uses coverImage first, falls back to gallery[0].imageUrl, and returns null when neither exists", () => {
    const selected = selectFeaturedProjectsBySlugs(
      [
        {
          slug: "revopz-website",
          title: "REVOPZ website",
          shortDescription: "Corporate website",
          coverImage: "https://example.com/cover.png",
          category: "WEB_DEV",
          gallery: [{ imageUrl: "https://example.com/gallery.png" }],
          technologies: [{ name: "Next.js" }],
        },
        {
          slug: "revopz-internal-management-system",
          title: "REVOPZ internal management system",
          shortDescription: "Operations app",
          coverImage: "",
          category: "MOBILE_APP",
          gallery: [{ imageUrl: "https://example.com/app-gallery.png" }],
          technologies: [{ name: "React Native" }],
        },
        {
          slug: "no-image-project",
          title: "No Image Project",
          shortDescription: "Text only",
          coverImage: null,
          category: "WEB_DEV",
          gallery: [],
          technologies: [],
        },
      ],
      [
        "revopz-website",
        "revopz-internal-management-system",
        "no-image-project",
        "missing-slug",
      ]
    );

    assert.equal(selected.length, 3);
    assert.equal(selected[0].imageUrl, "https://example.com/cover.png");
    assert.equal(selected[1].imageUrl, "https://example.com/app-gallery.png");
    assert.equal(selected[2].imageUrl, null);
  });

  it("contains no empty src attributes or placeholder strings in offer components", () => {
    const imageComp = fs.readFileSync(
      path.resolve("src/components/year-end-offer/OfferProjectImage.tsx"),
      "utf8"
    );
    assert.equal(imageComp.includes('src=""'), false);
    assert.equal(imageComp.includes("if (!src || !src.trim() || failed)"), true);
  });
});

describe("Part B: Scroll-Driven Animation Safety & Accessibility", () => {
  it("gates all animation-timeline rules behind @supports (animation-timeline: view()) and @media (prefers-reduced-motion: no-preference)", () => {
    const css = fs.readFileSync(
      path.resolve("src/app/year-end-offer/offer.css"),
      "utf8"
    );

    const gateIdx = css.indexOf("@supports (animation-timeline: view())");
    assert.notEqual(gateIdx, -1, "Missing @supports (animation-timeline: view())");

    const beforeGate = css.slice(0, gateIdx);
    assert.equal(
      beforeGate.includes("animation-timeline"),
      false,
      "Found animation-timeline outside @supports gate"
    );

    const afterGate = css.slice(gateIdx);
    assert.equal(
      afterGate.includes("@media (prefers-reduced-motion: no-preference)"),
      true,
      "Missing @media (prefers-reduced-motion: no-preference) inside @supports gate"
    );
  });

  it("animates only transform and opacity in keyframes", () => {
    const css = fs.readFileSync(
      path.resolve("src/app/year-end-offer/offer.css"),
      "utf8"
    );
    const keyframeBlocks = css.match(/@keyframes\s+[\w-]+\s*\{[\s\S]*?\n\}/g) ?? [];
    assert.equal(keyframeBlocks.length > 0, true);

    for (const block of keyframeBlocks) {
      const forbidden = /\b(width|height|top|left|right|bottom|filter|box-shadow)\s*:/;
      assert.equal(
        forbidden.test(block),
        false,
        `Forbidden animated property in keyframe block:\n${block}`
      );
    }
  });
});

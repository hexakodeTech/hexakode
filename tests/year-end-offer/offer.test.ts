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
import { initOfferArrive } from "../../src/lib/year-end-offer/arrive.ts";
import {
  appendSourceLineToNote,
  captureAndLoadSessionUtm,
  parseSourceLineFromNote,
  sanitizeUtmParams,
} from "../../src/lib/year-end-offer/utm.ts";
import {
  checkRateLimit,
  getTrustedClientIp,
} from "../../src/lib/security/rate-limit.ts";
import {
  buildEnquiryEmailContent,
  notifyNewEnquiry,
  PLACEHOLDER_OFFER_EMAIL,
} from "../../src/lib/enquiries/notify.ts";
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

describe("Round 3: Arrival Animation Safety, Hooks & OfferArrive Logic", () => {
  it("removes animation-timeline: view() and keeps only scroll(nearest) inside @supports + no-preference", () => {
    const css = fs.readFileSync(
      path.resolve("src/app/year-end-offer/offer.css"),
      "utf8"
    );
    assert.equal(css.includes("animation-timeline: view()"), false);
    assert.equal(css.includes("animation-timeline: scroll(nearest)"), true);
    assert.equal(css.includes("@supports (animation-timeline: scroll())"), true);
  });

  it("scopes every [data-arrive] hiding rule under .offer-js and @media (prefers-reduced-motion: no-preference)", () => {
    const css = fs.readFileSync(
      path.resolve("src/app/year-end-offer/offer.css"),
      "utf8"
    );
    const arriveSectionStart = css.indexOf(
      "/* Progressive arrival transitions:"
    );
    assert.notEqual(arriveSectionStart, -1);

    const beforeArrive = css.slice(0, arriveSectionStart);
    assert.equal(beforeArrive.includes("[data-arrive]"), false);

    const arriveBlock = css.slice(arriveSectionStart);
    assert.equal(
      arriveBlock.includes("@media (prefers-reduced-motion: no-preference)"),
      true
    );
    assert.equal(arriveBlock.includes(".offer-js [data-arrive]"), true);
    assert.equal(arriveBlock.includes("@media print"), true);
  });

  it("transitions and animates only opacity and transform in arrival rules", () => {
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

    const arriveSectionStart = css.indexOf(
      "/* Progressive arrival transitions:"
    );
    const arriveBlock = css.slice(arriveSectionStart);
    const transitions = arriveBlock.match(/transition:\s*([^;]+);/g) ?? [];
    assert.equal(transitions.length > 0, true);
    for (const tr of transitions) {
      assert.equal(
        /\b(width|height|top|left|right|bottom|filter|box-shadow)\b/.test(tr),
        false,
        `Forbidden transitioned property in arrival CSS: ${tr}`
      );
      const clauses = tr
        .replace(/^transition:\s*/, "")
        .replace(/;$/, "")
        .split(/,\s*(?=[a-z-]+\s+\d)/);
      for (const clause of clauses) {
        if (clause.includes("--arrive-delay")) {
          assert.equal(
            /^(opacity|transform)\b/.test(clause.trim()),
            true,
            `--arrive-delay may only apply to opacity/transform, found: ${clause}`
          );
        }
      }
    }
  });

  it("keeps server markup free of offer-js/is-in and wires expected data-arrive hooks", () => {
    const offerPage = fs.readFileSync(
      path.resolve("src/app/year-end-offer/page.tsx"),
      "utf8"
    );
    const workCard = fs.readFileSync(
      path.resolve("src/components/year-end-offer/OfferWorkCard.tsx"),
      "utf8"
    );

    assert.equal(offerPage.includes("<OfferArrive />"), true);
    assert.equal(offerPage.includes('id="offer-root"'), true);
    assert.equal(offerPage.includes("offer-js"), false);
    assert.equal(offerPage.includes("is-in"), false);
    assert.equal(workCard.includes('data-arrive=""'), true);

    assert.equal((offerPage.match(/data-arrive="bridge"/g) ?? []).length, 5);
    assert.equal((offerPage.match(/data-arrive="badge"/g) ?? []).length, 5);
    assert.equal(offerPage.includes('data-arrive="process-line"'), true);
    assert.equal(offerPage.includes('data-arrive="panel"'), true);
    assert.equal(offerPage.includes('data-arrive="chip"'), true);
    assert.equal(offerPage.includes('data-arrive="node"'), true);
    assert.equal(offerPage.includes('data-arrive="node-final"'), true);
  });

  it("initOfferArrive handles reduced motion, missing IO, initial visibility, intersection, and focusin", () => {
    class MockClassList {
      private set = new Set<string>();
      add(c: string) {
        this.set.add(c);
      }
      remove(c: string) {
        this.set.delete(c);
      }
      contains(c: string) {
        return this.set.has(c);
      }
    }

    type Listener = (event: unknown) => void;
    function createMockEl(top: number, bottom: number, arriveAttr: string | null = "") {
      const listeners = new Map<string, Listener[]>();
      const el = {
        classList: new MockClassList(),
        parentElement: null as unknown,
        hasAttribute: (name: string) => name === "data-arrive" && arriveAttr !== null,
        getBoundingClientRect: () => ({ top, bottom }),
        closest: (sel: string) => (sel === "[data-arrive]" && arriveAttr !== null ? el : null),
        querySelectorAll: () => [],
        addEventListener: (type: string, fn: Listener) => {
          listeners.set(type, [...(listeners.get(type) ?? []), fn]);
        },
        removeEventListener: (type: string, fn: Listener) => {
          listeners.set(
            type,
            (listeners.get(type) ?? []).filter((f) => f !== fn)
          );
        },
        dispatchFocusIn: (target: unknown) => {
          for (const fn of listeners.get("focusin") ?? []) {
            fn({ target });
          }
        },
      };
      return el;
    }

    function createMockRoot(children: ReturnType<typeof createMockEl>[]) {
      const root = createMockEl(0, 2000, null);
      const baseContains = (node: unknown) => children.includes(node as never);
      return Object.assign(root, {
        contains: baseContains,
        querySelectorAll: (sel: string) => (sel === "[data-arrive]" ? children : []),
      });
    }

    function createMockEnv({
      reducedMotion = false,
      hasIO = true,
    }: {
      reducedMotion?: boolean;
      hasIO?: boolean;
    }) {
      let ioCallback: ((entries: Array<{ isIntersecting: boolean; target: unknown }>) => void) | null = null;
      const unobserved: unknown[] = [];
      const observed: unknown[] = [];
      let disconnected = false;

      class MockIO {
        constructor(cb: typeof ioCallback) {
          ioCallback = cb;
        }
        observe(target: unknown) {
          observed.push(target);
        }
        unobserve(target: unknown) {
          unobserved.push(target);
        }
        disconnect() {
          disconnected = true;
        }
      }

      const win = {
        innerHeight: 800,
        location: { hash: "" },
        matchMedia: () => ({
          matches: reducedMotion,
          addEventListener: () => {},
          removeEventListener: () => {},
        }),
        IntersectionObserver: hasIO ? MockIO : undefined,
        addEventListener: () => {},
        removeEventListener: () => {},
        setTimeout: () => 1,
        clearTimeout: () => {},
      };

      const doc = {
        documentElement: { clientHeight: 800 },
        getElementById: () => null,
      };

      return {
        win,
        doc,
        triggerIntersect: (target: unknown) => {
          ioCallback?.([{ isIntersecting: true, target }]);
        },
        getObserved: () => observed,
        getUnobserved: () => unobserved,
        isDisconnected: () => disconnected,
      };
    }

    // 1. Reduced motion -> no-op
    const rmRoot = createMockRoot([createMockEl(1200, 1400)]);
    const rmEnv = createMockEnv({ reducedMotion: true });
    const rmCleanup = initOfferArrive(rmRoot as unknown as HTMLElement, rmEnv as never);
    assert.equal(rmRoot.classList.contains("offer-js"), false);
    rmCleanup();

    // 2. Missing IntersectionObserver -> no-op
    const noIoRoot = createMockRoot([createMockEl(1200, 1400)]);
    const noIoEnv = createMockEnv({ hasIO: false });
    const noIoCleanup = initOfferArrive(noIoRoot as unknown as HTMLElement, noIoEnv as never);
    assert.equal(noIoRoot.classList.contains("offer-js"), false);
    noIoCleanup();

    // 3. Above/in-viewport gets is-in immediately; below-viewport observed, then reveals + unobserves; focusin reveals
    const onScreen = createMockEl(100, 300);
    const belowFold = createMockEl(1200, 1400);
    const focusedBelow = createMockEl(1600, 1800);
    const root = createMockRoot([onScreen, belowFold, focusedBelow]);
    const env = createMockEnv({ reducedMotion: false, hasIO: true });

    const cleanup = initOfferArrive(root as unknown as HTMLElement, env as never);
    assert.equal(root.classList.contains("offer-js"), true);
    assert.equal(onScreen.classList.contains("is-in"), true);
    assert.equal(belowFold.classList.contains("is-in"), false);
    assert.deepEqual(env.getObserved(), [belowFold, focusedBelow]);

    env.triggerIntersect(belowFold);
    assert.equal(belowFold.classList.contains("is-in"), true);
    assert.deepEqual(env.getUnobserved(), [belowFold]);

    root.dispatchFocusIn(focusedBelow);
    assert.equal(focusedBelow.classList.contains("is-in"), true);

    cleanup();
    assert.equal(env.isDisconnected(), true);
  });
});

describe("Round 4: Hover Interactions, Touch Guard & Reduced-Motion Safety", () => {
  it("gates all hover rules inside @media (hover: hover) and (pointer: fine) and motion hovers inside prefers-reduced-motion: no-preference", () => {
    const css = fs.readFileSync(
      path.resolve("src/app/year-end-offer/offer.css"),
      "utf8"
    );
    const colourHoverIdx = css.indexOf(
      "/* Colour-only and arrow hover states on fine-pointer hover devices */"
    );
    const motionHoverIdx = css.indexOf(
      "/* Motion hover & focus-visible arrow nudges: gated by no-preference */"
    );
    const arriveIdx = css.indexOf("/* Progressive arrival transitions:");

    assert.notEqual(colourHoverIdx, -1);
    assert.notEqual(motionHoverIdx, -1);
    assert.notEqual(arriveIdx, -1);

    const beforeHoverSection = css.slice(0, colourHoverIdx);
    assert.equal(
      beforeHoverSection.includes(":hover"),
      false,
      "Found :hover rule before @media (hover: hover) and (pointer: fine)"
    );

    const colourHoverSection = css.slice(colourHoverIdx, motionHoverIdx);
    assert.equal(
      colourHoverSection.includes("@media (hover: hover) and (pointer: fine)"),
      true
    );
    assert.equal(
      /\b(translate|scale|rotate)\s*:/.test(colourHoverSection),
      false,
      "Found motion property in colour-only hover section"
    );

    const motionHoverSection = css.slice(motionHoverIdx, arriveIdx);
    assert.equal(
      motionHoverSection.includes("@media (prefers-reduced-motion: no-preference)"),
      true
    );
    assert.equal(
      motionHoverSection.includes("@media (hover: hover) and (pointer: fine)"),
      true
    );
  });

  it("never uses transition: all, never transitions box-shadow, and never mutates layout properties on hover", () => {
    const css = fs.readFileSync(
      path.resolve("src/app/year-end-offer/offer.css"),
      "utf8"
    );
    assert.equal(/transition\s*:\s*all\b/.test(css), false);

    const allTransitions = css.match(/transition:\s*[^;]+;/g) ?? [];
    for (const tr of allTransitions) {
      assert.equal(
        /\bbox-shadow\b/.test(tr),
        false,
        `Forbidden box-shadow transition found: ${tr}`
      );
    }

    const hoverStart = css.indexOf(
      "/* Colour-only and arrow hover states on fine-pointer hover devices */"
    );
    const arriveIdx = css.indexOf("/* Progressive arrival transitions:");
    const hoverSlice = css.slice(hoverStart, arriveIdx);
    assert.equal(
      /\b(width|height|margin|padding|border-width|top|left)\s*:/.test(hoverSlice),
      false,
      "Found layout-mutating property inside hover section"
    );
  });

  it("uses decorative arrow content with empty alt and 0ms delay on hover transitions for data-arrive elements", () => {
    const css = fs.readFileSync(
      path.resolve("src/app/year-end-offer/offer.css"),
      "utf8"
    );
    assert.equal(css.includes('content: "\\2192" / ""'), true);
    assert.equal(css.includes("translate 200ms cubic-bezier(0.2, 0.8, 0.2, 1) 0ms"), true);
    assert.equal(css.includes("scale 200ms cubic-bezier(0.2, 0.8, 0.2, 1) 0ms"), true);
  });

  it("orbits outer hexagons on load, spins centre -180deg, and drives non-flickering 30deg inner hover via :has(.offer-hx-center:hover)", () => {
    const css = fs.readFileSync(
      path.resolve("src/app/year-end-offer/offer.css"),
      "utf8"
    );
    const offerPage = fs.readFileSync(
      path.resolve("src/app/year-end-offer/page.tsx"),
      "utf8"
    );

    assert.equal(css.includes("animation-iteration-count: infinite"), false);
    assert.equal(offerPage.includes('<g className="offer-hx-orbit">'), true);
    assert.equal(offerPage.includes('className="offer-hx-inner"'), true);
    assert.equal(offerPage.includes("offer-hx offer-hx-inner"), false);

    assert.equal(css.includes("offer-hx-orbit-in"), true);
    assert.equal(css.includes("offer-hx-rot-center"), true);
    assert.equal(css.includes("rotate: -120deg;"), true);
    assert.equal(css.includes("rotate: -180deg;"), true);
    assert.equal(css.includes("rotate: 0deg;"), true);

    assert.equal(
      css.includes(".offer-scope .offer-hx-inner {\n  pointer-events: none;"),
      true
    );
    assert.equal(
      css.includes(".offer-hero-cluster:has(.offer-hx-center:hover) .offer-hx-inner"),
      true
    );
    assert.equal(css.includes("rotate: 30deg;"), true);
    assert.equal(css.includes("rotate 600ms cubic-bezier(0.2, 0.8, 0.2, 1) 0ms"), true);
  });
});

describe("Audit Fixes: Clarity Mask, Privacy Notice, Admin Placeholder & X-Robots-Tag", () => {
  it("adds data-clarity-mask=\"true\" to OfferForm form/success/failure panels and ContactForm", () => {
    const offerForm = fs.readFileSync(
      path.resolve("src/components/year-end-offer/OfferForm.tsx"),
      "utf8"
    );
    const contactForm = fs.readFileSync(
      path.resolve("src/components/contact/ContactForm.tsx"),
      "utf8"
    );
    assert.equal(
      (offerForm.match(/data-clarity-mask="true"/g) ?? []).length >= 3,
      true
    );
    assert.equal(contactForm.includes('data-clarity-mask="true"'), true);
  });

  it("includes the privacy notice and /privacy-policy Link under OfferForm submit", () => {
    const offerForm = fs.readFileSync(
      path.resolve("src/components/year-end-offer/OfferForm.tsx"),
      "utf8"
    );
    assert.equal(
      offerForm.includes("We use your details only to reply to your enquiry."),
      true
    );
    assert.equal(offerForm.includes('href="/privacy-policy"'), true);
    assert.equal(
      fs.existsSync(path.resolve("src/app/privacy-policy/page.tsx")),
      true
    );
  });

  it("renders 'No email (phone only)' without mailto and shows 'Year-end offer' tag in EnquiryTable", () => {
    const table = fs.readFileSync(
      path.resolve("src/components/admin/EnquiryTable.tsx"),
      "utf8"
    );
    const actions = fs.readFileSync(
      path.resolve("src/lib/enquiries/actions.ts"),
      "utf8"
    );
    assert.equal(table.includes("OFFER_PLACEHOLDER_EMAIL"), true);
    assert.equal(table.includes("No email (phone only)"), true);
    assert.equal(table.includes("mailto:"), false);
    assert.equal(table.includes("OFFER_BUDGET_MARKER"), true);
    assert.equal(table.includes("Year-end offer"), true);
    assert.equal(actions.includes("budget: e.budget || ''"), true);
  });

  it("configures X-Robots-Tag: noindex, nofollow in next.config.ts while keeping Open Graph metadata", () => {
    const nextConfig = fs.readFileSync(
      path.resolve("next.config.ts"),
      "utf8"
    );
    const offerPage = fs.readFileSync(
      path.resolve("src/app/year-end-offer/page.tsx"),
      "utf8"
    );
    assert.equal(nextConfig.includes('source: "/year-end-offer"'), true);
    assert.equal(nextConfig.includes('source: "/year-end-offer/"'), true);
    assert.equal(nextConfig.includes('key: "X-Robots-Tag"'), true);
    assert.equal(nextConfig.includes('value: "noindex, nofollow"'), true);
    assert.equal(offerPage.includes("openGraph:"), true);
    assert.equal(offerPage.includes("robots: OFFER_ROBOTS"), true);

    const builtHtmlPath = path.resolve(".next/server/app/year-end-offer.html");
    if (fs.existsSync(builtHtmlPath)) {
      const html = fs.readFileSync(builtHtmlPath, "utf8");
      const robotsMetas = html.match(/<meta\s+name="robots"[^>]*>/gi) ?? [];
      assert.equal(robotsMetas.length, 1);
      assert.equal(robotsMetas[0].includes('content="noindex, nofollow"'), true);
      assert.equal(html.includes("index, follow"), false);
    }
  });
});

describe("Group B: Image Host Pattern Hardening", () => {
  it("contains no *.supabase.co wildcard in images.remotePatterns and allows exact portfolio-assets and blog-assets paths", () => {
    const nextConfig = fs.readFileSync(
      path.resolve("next.config.ts"),
      "utf8"
    );
    const imagesBlock = nextConfig.slice(
      nextConfig.indexOf("images:"),
      nextConfig.indexOf("experimental:")
    );
    assert.equal(imagesBlock.includes("*.supabase.co"), false);
    assert.equal(
      imagesBlock.includes("/storage/v1/object/public/portfolio-assets/**"),
      true
    );
    assert.equal(
      imagesBlock.includes("/storage/v1/object/public/blog-assets/**"),
      true
    );
  });
});

describe("Group C: UTM & Source Capture", () => {
  it("sanitizes UTM values, drops disallowed chars, truncates to 64 chars, and ignores unknown keys", () => {
    const longVal = "a".repeat(80);
    const cleaned = sanitizeUtmParams({
      utm_source: "insta<script>!gram",
      utm_medium: "paid social+feed_1.0",
      utm_campaign: longVal,
      unknown_key: "should-be-ignored",
    });

    assert.equal(cleaned.utm_source, "instascriptgram");
    assert.equal(cleaned.utm_medium, "paid social+feed_1.0");
    assert.equal(cleaned.utm_campaign?.length, 64);
    assert.equal("unknown_key" in cleaned, false);
  });

  it("persists URL UTMs to sessionStorage and restores them when URL has none", () => {
    const storage = createMemoryStorage();
    const initial = captureAndLoadSessionUtm(
      "?utm_source=instagram&utm_medium=social&utm_campaign=year-end&foo=bar",
      storage
    );
    assert.deepEqual(initial, {
      utm_source: "instagram",
      utm_medium: "social",
      utm_campaign: "year-end",
    });

    const later = captureAndLoadSessionUtm("", storage);
    assert.deepEqual(later, initial);
  });

  it("appends [Source] line, handles empty notes, preserves [Source] when truncating long notes, and parses back", () => {
    const utms = {
      utm_source: "instagram",
      utm_medium: "social",
      utm_campaign: "year-end",
    };

    const onlySource = appendSourceLineToNote(null, utms, 2000);
    assert.equal(
      onlySource,
      "[Source] utm_source=instagram; utm_medium=social; utm_campaign=year-end"
    );

    const noUtms = appendSourceLineToNote("Need a website", {}, 2000);
    assert.equal(noUtms, "Need a website");
    assert.equal(parseSourceLineFromNote(noUtms ?? "").sourceLine, null);

    const longNote = "x".repeat(2000);
    const combined = appendSourceLineToNote(longNote, utms, 2000);
    assert.ok(combined);
    assert.equal(combined.length <= 2000, true);
    assert.equal(
      combined.endsWith(
        "[Source] utm_source=instagram; utm_medium=social; utm_campaign=year-end"
      ),
      true
    );

    const parsed = parseSourceLineFromNote(combined);
    assert.deepEqual(parsed.utms, utms);
  });
});

describe("Group D: Trusted IP & Optional Shared Rate Limiting", () => {
  it("prefers platform headers and falls back to last hop in x-forwarded-for (ignoring spoofed first hop)", () => {
    const withVercel = new Headers({
      "x-forwarded-for": "1.2.3.4, 5.6.7.8",
      "x-vercel-forwarded-for": "203.0.113.9",
    });
    assert.equal(getTrustedClientIp(withVercel), "203.0.113.9");

    const withSpoofedFirst = new Headers({
      "x-forwarded-for": "9.9.9.9, 198.51.100.42",
    });
    assert.equal(getTrustedClientIp(withSpoofedFirst), "198.51.100.42");

    const withRealIp = new Headers({
      "x-real-ip": "198.51.100.77",
      "x-forwarded-for": "9.9.9.9",
    });
    assert.equal(getTrustedClientIp(withRealIp), "198.51.100.77");
  });

  it("falls back to in-memory limiter when Upstash is not configured and enforces limit", async () => {
    const ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
    for (let i = 0; i < 5; i++) {
      const limited = await checkRateLimit({
        ip,
        actionKey: "forms-test",
        limit: 5,
        windowMs: 60000,
        upstashLimiter: null,
      });
      assert.equal(limited, false);
    }
    const sixth = await checkRateLimit({
      ip,
      actionKey: "forms-test",
      limit: 5,
      windowMs: 60000,
      upstashLimiter: null,
    });
    assert.equal(sixth, true);
  });

  it("fails open when Upstash limiter throws an error", async () => {
    const limited = await checkRateLimit({
      ip: "203.0.113.55",
      actionKey: "forms-fail-open",
      limit: 5,
      windowMs: 60000,
      upstashLimiter: {
        limit: async () => {
          throw new Error("Redis timeout");
        },
      },
    });
    assert.equal(limited, false);
  });
});

describe("Group E: Enquiry Email Notification Helper", () => {
  it("formats Year-end offer and Contact form subjects/fields, escapes HTML, and strips subject CR/LF", () => {
    const offerMail = buildEnquiryEmailContent({
      source: "Year-end offer",
      name: "Asha\r\nBcc: evil@attacker.com",
      business: "Malabar <Crafts> & Co",
      phone: "9539828694",
      email: "asha@example.com",
      requirement: "Year-End Offer: Website",
      note: "<script>alert(1)</script>",
      sourceLine: "[Source] utm_source=instagram",
    });

    assert.equal(offerMail.subject.includes("\r"), false);
    assert.equal(offerMail.subject.includes("\n"), false);
    assert.equal(offerMail.subject.length <= 120, true);
    assert.equal(offerMail.subject.includes("(Year-end offer)"), true);
    assert.equal(offerMail.replyTo, "asha@example.com");
    assert.equal(offerMail.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), true);
    assert.equal(offerMail.html.includes("Malabar &lt;Crafts&gt; &amp; Co"), true);
    assert.equal(offerMail.text.includes("[Source] utm_source=instagram"), true);

    const contactMail = buildEnquiryEmailContent({
      source: "Contact form",
      name: "Navaneeth",
      email: "navaneeth@example.com",
      requirement: "web-development (50k-100k)",
      note: "Looking for a redesign.",
    });
    assert.equal(contactMail.subject, "New enquiry: Navaneeth (Contact form)");
    assert.equal(contactMail.replyTo, "navaneeth@example.com");
  });

  it("never uses placeholder email as replyTo and includes WhatsApp link for phone-only enquiries", () => {
    const phoneOnly = buildEnquiryEmailContent({
      source: "Year-end offer",
      name: "Ravi",
      phone: "9539828694",
      email: PLACEHOLDER_OFFER_EMAIL,
      requirement: "Year-End Offer: Mobile app",
    });

    assert.equal(phoneOnly.replyTo, undefined);
    assert.equal(phoneOnly.text.includes(PLACEHOLDER_OFFER_EMAIL), false);
    assert.equal(phoneOnly.html.includes(PLACEHOLDER_OFFER_EMAIL), false);
    assert.equal(phoneOnly.text.includes("Reply by phone or WhatsApp: 9539828694"), true);
    assert.equal(phoneOnly.text.includes("https://wa.me/919539828694"), true);
  });

  it("skips sending silently when SMTP env vars are missing and never throws on transport failure", async () => {
    const skipped = await notifyNewEnquiry(
      {
        source: "Year-end offer",
        name: "Asha",
        email: "asha@example.com",
        requirement: "Website",
      },
      { env: {} }
    );
    assert.deepEqual(skipped, { sent: false, skipped: true });

    const failed = await notifyNewEnquiry(
      {
        source: "Year-end offer",
        name: "Asha",
        email: "asha@example.com",
        requirement: "Website",
      },
      {
        env: { ENQUIRY_NOTIFY_FROM: "noreply@hexakode.in" },
        transport: {
          sendMail: async () => {
            throw new Error("SMTP down");
          },
        },
      }
    );
    assert.deepEqual(failed, { sent: false, error: true });
  });
});

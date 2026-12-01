import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./offer.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import OfferStatus from "@/components/year-end-offer/OfferStatus";
import OfferForm from "@/components/year-end-offer/OfferForm";
import OfferPageTracker from "@/components/year-end-offer/OfferPageTracker";
import OfferTrackedLink from "@/components/year-end-offer/OfferTrackedLink";
import OfferArrive from "@/components/year-end-offer/OfferArrive";
import OfferWorkCard, {
  type OfferWorkCardData,
} from "@/components/year-end-offer/OfferWorkCard";
import {
  OFFER_FEATURED_PROJECT_SLUGS,
  OFFER_ROBOTS,
} from "@/config/year-end-offer";
import {
  getFeaturedPortfolioProjectsBySlugs,
  type FeaturedOfferProject,
} from "@/modules/portfolio/services/portfolio.service";
import {
  WHATSAPP_URL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  CONTACT_EMAIL,
  CONTACT_EMAIL_HREF,
} from "@/constants/contact";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Year-End Offer | HexaKode",
  description:
    "Special year-end offers on websites and mobile apps from HexaKode, a Kerala-based engineering team. Request a customised quote.",
  robots: OFFER_ROBOTS,
  alternates: {
    canonical: "https://hexakode.in/year-end-offer",
  },
  openGraph: {
    title: "Year-End Offer | HexaKode",
    description:
      "Special year-end offers on websites and mobile apps from a Kerala-based engineering team. Request a customised quote.",
    url: "https://hexakode.in/year-end-offer",
    siteName: "HexaKode",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HexaKode Year-End Offer",
      },
    ],
  },
};

const FALLBACK_WORK_COPY: Record<
  string,
  Omit<OfferWorkCardData, "imageUrl">
> = {
  "revopz-website": {
    slug: "revopz-website",
    title: "REVOPZ website",
    description:
      "A modern corporate website, designed and developed by HexaKode.",
    chips: ["Next.js", "Firebase", "Corporate website"],
    imageAlt: "Screenshot of the REVOPZ corporate website",
    iconKind: "web",
    placement: "work_revopz_website",
  },
  "revopz-internal-management-system": {
    slug: "revopz-internal-management-system",
    title: "REVOPZ internal management system",
    description:
      "A secure mobile app that helps run manufacturing operations.",
    chips: ["Mobile app", "Manufacturing operations"],
    imageAlt: "Screenshot of the REVOPZ internal management system app",
    iconKind: "mobile",
    placement: "work_revopz_app",
  },
};

function buildOfferWorkCards(
  dbProjects: FeaturedOfferProject[],
  slugs: readonly string[]
): OfferWorkCardData[] {
  if (dbProjects.length === 0) {
    return slugs
      .map((slug) => FALLBACK_WORK_COPY[slug])
      .filter((item): item is Omit<OfferWorkCardData, "imageUrl"> => Boolean(item))
      .map((item) => ({ ...item, imageUrl: null }));
  }

  const bySlug = new Map(dbProjects.map((project) => [project.slug, project]));
  const cards: OfferWorkCardData[] = [];

  for (const slug of slugs) {
    const project = bySlug.get(slug);
    if (!project) continue;

    const preset = FALLBACK_WORK_COPY[slug];
    if (preset) {
      cards.push({
        ...preset,
        imageUrl: project.imageUrl,
        imageAlt: `Screenshot of the ${project.title}`,
      });
    } else {
      cards.push({
        slug: project.slug,
        title: project.title,
        description: project.shortDescription,
        chips: project.technologies.slice(0, 3),
        imageUrl: project.imageUrl,
        imageAlt: `Screenshot of the ${project.title}`,
        iconKind: project.category.toLowerCase().includes("mobile")
          ? "mobile"
          : "web",
        placement: `work_${project.slug}`,
      });
    }
  }

  return cards;
}

function ThreadNode({
  mode = "entry",
}: {
  mode?: "hero" | "entry" | "final";
}) {
  if (mode === "hero") {
    return (
      <svg className="offer-node" aria-hidden="true" viewBox="0 0 24 27">
        <polygon
          points="12,1 22.5,7 22.5,20 12,26 1.5,20 1.5,7"
          fill="#0B93CB"
          stroke="#0B93CB"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (mode === "final") {
    return (
      <svg
        className="offer-node"
        data-arrive="node-final"
        aria-hidden="true"
        viewBox="0 0 24 27"
        style={{ top: 0 }}
      >
        <polygon
          points="12,1 22.5,7 22.5,20 12,26 1.5,20 1.5,7"
          fill="#0B93CB"
          stroke="#0E4FA0"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      className="offer-node"
      data-arrive="node"
      aria-hidden="true"
      viewBox="0 0 24 27"
    >
      <polygon
        points="12,1 22.5,7 22.5,20 12,26 1.5,20 1.5,7"
        fill="#0B93CB"
        stroke="#0B93CB"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BridgeChevron() {
  return (
    <svg
      className="offer-bridge-chev shrink-0"
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 3l5 5-5 5" />
    </svg>
  );
}

const TRUSTED_TOOLS = [
  "Next.js",
  "React",
  "Flutter",
  "React Native",
  "TypeScript",
  "Firebase",
  "Supabase",
  "Tailwind CSS",
] as const;

export default async function YearEndOfferPage() {
  const featuredProjects = await getFeaturedPortfolioProjectsBySlugs(
    OFFER_FEATURED_PROJECT_SLUGS
  );
  const workCards = buildOfferWorkCards(
    featuredProjects,
    OFFER_FEATURED_PROJECT_SLUGS
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#44556B]">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="offer-scope flex-1 outline-none">
        <div id="offer-root">
          <OfferPageTracker />
          <OfferArrive />

          <div className="offer-flowzone">
            <div className="offer-rail" aria-hidden="true">
              <div className="offer-rail-fill" />
            </div>

            {/* 1. HERO: where you are */}
            <section
              id="top"
              aria-labelledby="hero-heading"
              data-offer-section="hero"
              style={{
                padding: "112px 0 0",
                background:
                  "radial-gradient(60% 80% at 85% 10%, #DDF1FB, transparent 70%)",
              }}
            >
              <div className="offer-wrap">
                <ThreadNode mode="hero" />

                <div className="flex flex-wrap items-center gap-x-6 gap-y-10">
                  <div className="flex flex-[1_1_460px] flex-col items-start gap-7">
                    <OfferStatus />

                    <h1
                      id="hero-heading"
                      style={{
                        margin: 0,
                        maxWidth: "13ch",
                        fontSize: "clamp(40px, 6.2vw, 74px)",
                        fontWeight: 600,
                        lineHeight: 1.04,
                        letterSpacing: "-0.035em",
                        color: "#0A1B33",
                      }}
                    >
                      Your business deserves a{" "}
                      <span
                        className="offer-grad-text"
                        style={{
                          background: "linear-gradient(100deg, #0A87BD, #0E4FA0)",
                          WebkitBackgroundClip: "text",
                          backgroundClip: "text",
                          color: "transparent",
                        }}
                      >
                        digital upgrade.
                      </span>
                    </h1>

                    <p
                      style={{
                        margin: 0,
                        maxWidth: "520px",
                        fontSize: "clamp(17px, 2vw, 19px)",
                        color: "#44556B",
                      }}
                    >
                      Special year-end offers on websites and mobile apps from a
                      Kerala-based engineering team. Tell us what you need and we
                      will send a customised quote.
                    </p>

                    <div className="flex flex-wrap gap-3">
                      <OfferTrackedLink
                        href="#quote"
                        eventName="offer_cta_click"
                        parameters={{ placement: "hero_primary" }}
                        className="offer-btn offer-btn-dark inline-flex min-h-[52px] items-center justify-center rounded-full px-7 text-[16px] font-medium"
                      >
                        Request your quote
                      </OfferTrackedLink>
                      <OfferTrackedLink
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        eventName="offer_whatsapp_click"
                        className="offer-btn offer-btn-line inline-flex min-h-[52px] items-center justify-center rounded-full px-[26px] text-[16px] font-medium"
                      >
                        Chat on WhatsApp
                      </OfferTrackedLink>
                    </div>

                    <p className="m-0 text-[14px] text-[#5B6B80]">
                      Domain, hosting and extras are always listed separately in
                      your quote.
                    </p>
                  </div>

                  <div className="offer-hero-cluster">
                    <svg
                      aria-hidden="true"
                      viewBox="-150 -150 300 300"
                      style={{
                        display: "block",
                        width: "100%",
                        height: "auto",
                        pointerEvents: "none",
                        filter: "drop-shadow(0 22px 28px rgba(14,79,160,0.22))",
                      }}
                    >
                      <defs>
                        <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#12C0EE" />
                          <stop offset="1" stopColor="#0E4FA0" />
                        </linearGradient>
                      </defs>
                    <g className="offer-hx-orbit">
                      <g transform="translate(95.5 0)">
                        <polygon
                          className="offer-hx"
                          style={{ "--i": 1 } as CSSProperties}
                          points="0,-48 41.6,-24 41.6,24 0,48 -41.6,24 -41.6,-24"
                          fill="url(#hg)"
                          fillOpacity="0.85"
                        />
                      </g>
                      <g transform="translate(47.8 82.7)">
                        <polygon
                          className="offer-hx"
                          style={{ "--i": 2 } as CSSProperties}
                          points="0,-48 41.6,-24 41.6,24 0,48 -41.6,24 -41.6,-24"
                          fill="#EAF5FC"
                          stroke="#0B93CB"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                      </g>
                      <g transform="translate(-47.8 82.7)">
                        <polygon
                          className="offer-hx"
                          style={{ "--i": 3 } as CSSProperties}
                          points="0,-48 41.6,-24 41.6,24 0,48 -41.6,24 -41.6,-24"
                          fill="url(#hg)"
                          fillOpacity="0.4"
                        />
                      </g>
                      <g transform="translate(-95.5 0)">
                        <polygon
                          className="offer-hx"
                          style={{ "--i": 4 } as CSSProperties}
                          points="0,-48 41.6,-24 41.6,24 0,48 -41.6,24 -41.6,-24"
                          fill="#fff"
                          stroke="#0B93CB"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                      </g>
                      <g transform="translate(-47.8 -82.7)">
                        <polygon
                          className="offer-hx"
                          style={{ "--i": 5 } as CSSProperties}
                          points="0,-48 41.6,-24 41.6,24 0,48 -41.6,24 -41.6,-24"
                          fill="url(#hg)"
                          fillOpacity="0.62"
                        />
                      </g>
                      <g transform="translate(47.8 -82.7)">
                        <polygon
                          className="offer-hx"
                          style={{ "--i": 6 } as CSSProperties}
                          points="0,-48 41.6,-24 41.6,24 0,48 -41.6,24 -41.6,-24"
                          fill="#EAF5FC"
                          stroke="#0B93CB"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                      </g>
                    </g>
                    <g>
                      <polygon
                        className="offer-hx offer-hx-center"
                        style={{ "--i": 0 } as CSSProperties}
                        points="0,-54 46.8,-27 46.8,27 0,54 -46.8,27 -46.8,-27"
                        fill="url(#hg)"
                      />
                    </g>
                    <g>
                      <polygon
                        className="offer-hx-inner"
                        style={{ "--i": 0 } as CSSProperties}
                        points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeOpacity="0.85"
                      />
                    </g>
                    </svg>
                  </div>
                </div>

                <div
                  className="offer-bridge"
                  data-arrive="bridge"
                  style={{ marginTop: "72px" }}
                >
                  <span>
                    Every project starts with one question: what does your
                    business need?
                  </span>
                  <OfferTrackedLink
                    href="#services"
                    eventName="offer_bridge_click"
                    parameters={{ target_section: "services" }}
                  >
                    <span>See what we build</span>
                    <BridgeChevron />
                  </OfferTrackedLink>
                </div>
              </div>
            </section>

            {/* 2. WHAT YOU NEED */}
            <section id="services" data-offer-section="services" className="offer-sec">
              <div className="offer-wrap">
                <ThreadNode />
                <span
                  className="offer-pill"
                  data-arrive=""
                  style={{ "--i": 0 } as CSSProperties}
                >
                  What you need
                </span>
                <h2
                  className="offer-h2"
                  data-arrive=""
                  style={{ "--i": 1 } as CSSProperties}
                >
                  Start with the upgrade your business needs most.
                </h2>
                <p
                  className="offer-lede"
                  data-arrive=""
                  style={{ "--i": 2 } as CSSProperties}
                >
                  Three ways to begin. Each one is scoped around your business,
                  not a fixed template.
                </p>

                <div className="offer-grid">
                  <article
                    className="offer-card offer-card-interactive"
                    data-arrive=""
                    style={{ "--i": 0 } as CSSProperties}
                  >
                    <div className="offer-tile">
                      <svg
                        aria-hidden="true"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#0A74AD"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="4" width="18" height="16" rx="3" />
                        <path d="M3 9h18" />
                        <path d="M7 14h6" />
                      </svg>
                    </div>
                    <h3>Website launch</h3>
                    <p>
                      A credible home online for a business with no website yet,
                      built so customers can find and trust you.
                    </p>
                    <div className="offer-chips">
                      <span className="offer-chip">Landing pages</span>
                      <span className="offer-chip">Business websites</span>
                      <span className="offer-chip">Online shops</span>
                    </div>
                    <OfferTrackedLink
                      href="#quote"
                      eventName="offer_cta_click"
                      parameters={{ placement: "service_website_launch" }}
                      ariaLabel="Request your quote for a website launch"
                      className="offer-more"
                    >
                      Request your quote
                    </OfferTrackedLink>
                  </article>

                  <article
                    className="offer-card offer-card-interactive"
                    data-arrive=""
                    style={{ "--i": 1 } as CSSProperties}
                  >
                    <div className="offer-tile">
                      <svg
                        aria-hidden="true"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#0A74AD"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 12a8 8 0 0 0-14-5" />
                        <path d="M6 3v4h4" />
                        <path d="M4 12a8 8 0 0 0 14 5" />
                        <path d="M18 21v-4h-4" />
                      </svg>
                    </div>
                    <h3>Website revival</h3>
                    <p>
                      Make an outdated site faster, easier to use on a phone,
                      and better at turning visitors into enquiries.
                    </p>
                    <div className="offer-chips">
                      <span className="offer-chip">Redesign</span>
                      <span className="offer-chip">Mobile friendly</span>
                      <span className="offer-chip">
                        Speed and search-friendly pages
                      </span>
                    </div>
                    <OfferTrackedLink
                      href="#quote"
                      eventName="offer_cta_click"
                      parameters={{ placement: "service_website_revival" }}
                      ariaLabel="Request your quote for a website revival"
                      className="offer-more"
                    >
                      Request your quote
                    </OfferTrackedLink>
                  </article>

                  <article
                    className="offer-card offer-card-interactive"
                    data-arrive=""
                    style={{ "--i": 2 } as CSSProperties}
                  >
                    <div className="offer-tile">
                      <svg
                        aria-hidden="true"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#0A74AD"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
                        <path d="M10.5 5.5h3" />
                        <circle cx="12" cy="18.5" r="0.8" fill="#0A74AD" />
                      </svg>
                    </div>
                    <h3>Mobile app</h3>
                    <p>
                      Android and iOS apps for your customers, or to run your
                      own operations more smoothly.
                    </p>
                    <div className="offer-chips">
                      <span className="offer-chip">Customer apps</span>
                      <span className="offer-chip">Business apps</span>
                      <span className="offer-chip">
                        Works with your other tools
                      </span>
                    </div>
                    <OfferTrackedLink
                      href="#quote"
                      eventName="offer_cta_click"
                      parameters={{ placement: "service_mobile_app" }}
                      ariaLabel="Request your quote for a mobile app"
                      className="offer-more"
                    >
                      Request your quote
                    </OfferTrackedLink>
                  </article>
                </div>

                <div className="offer-bridge" data-arrive="bridge">
                  <span>Not sure which fits? See how a project runs first.</span>
                  <OfferTrackedLink
                    href="#process"
                    eventName="offer_bridge_click"
                    parameters={{ target_section: "process" }}
                  >
                    <span>See how a project runs</span>
                    <BridgeChevron />
                  </OfferTrackedLink>
                </div>
              </div>
            </section>

            {/* 3. HOW IT WORKS */}
            <section id="process" data-offer-section="process" className="offer-band">
              <div className="offer-wrap">
                <ThreadNode />
                <span
                  className="offer-pill"
                  data-arrive=""
                  style={
                    {
                      background: "#fff",
                      border: "1px solid #BFE3F3",
                      "--i": 0,
                    } as CSSProperties
                  }
                >
                  How it works
                </span>
                <h2
                  className="offer-h2"
                  data-arrive=""
                  style={{ "--i": 1 } as CSSProperties}
                >
                  A clear path from first call to launch.
                </h2>
                <p
                  className="offer-lede"
                  data-arrive=""
                  style={{ "--i": 2 } as CSSProperties}
                >
                  You know what is being built, what it costs and where it stands
                  at every step.
                </p>

                <div className="offer-process-wrap">
                  <div className="offer-process-track" aria-hidden="true">
                    <div
                      className="offer-process-line-fill"
                      data-arrive="process-line"
                    />
                  </div>

                  <ol role="list" className="m-0 flex list-none flex-wrap gap-5 p-0">
                    <li
                      className="offer-card offer-card-process"
                      data-arrive=""
                      style={{ flex: "1 1 200px", "--i": 0 } as CSSProperties}
                    >
                      <div
                        className="offer-hexnum"
                        data-arrive="badge"
                        aria-hidden="true"
                        style={{ "--i": 0 } as CSSProperties}
                      >
                        1
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Discovery call</h3>
                      <p>
                        We learn about your business, your customers and what is
                        not working today.
                      </p>
                    </li>
                    <li
                      className="offer-card offer-card-process"
                      data-arrive=""
                      style={{ flex: "1 1 200px", "--i": 1 } as CSSProperties}
                    >
                      <div
                        className="offer-hexnum"
                        data-arrive="badge"
                        aria-hidden="true"
                        style={{ "--i": 1 } as CSSProperties}
                      >
                        2
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Scope and quote</h3>
                      <p>
                        Clear deliverables, what is not included, and a
                        customised quote. Domain, hosting and extras are listed
                        separately.
                      </p>
                    </li>
                    <li
                      className="offer-card offer-card-process"
                      data-arrive=""
                      style={{ flex: "1 1 200px", "--i": 2 } as CSSProperties}
                    >
                      <div
                        className="offer-hexnum"
                        data-arrive="badge"
                        aria-hidden="true"
                        style={{ "--i": 2 } as CSSProperties}
                      >
                        3
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Build, with updates</h3>
                      <p>
                        You see progress along the way and can steer it while it
                        is still easy to change.
                      </p>
                    </li>
                    <li
                      className="offer-card offer-card-process"
                      data-arrive=""
                      style={{ flex: "1 1 200px", "--i": 3 } as CSSProperties}
                    >
                      <div
                        className="offer-hexnum"
                        data-arrive="badge"
                        aria-hidden="true"
                        style={{ "--i": 3 } as CSSProperties}
                      >
                        4
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Test and launch</h3>
                      <p>
                        Everything is tested first, then goes live once you
                        approve it.
                      </p>
                    </li>
                    <li
                      className="offer-card offer-card-process"
                      data-arrive=""
                      style={{ flex: "1 1 200px", "--i": 4 } as CSSProperties}
                    >
                      <div
                        className="offer-hexnum"
                        data-arrive="badge"
                        aria-hidden="true"
                        style={{ "--i": 4 } as CSSProperties}
                      >
                        5
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Handover and support</h3>
                      <p>
                        You receive what we built, with maintenance and support
                        available if you want it.
                      </p>
                    </li>
                  </ol>
                </div>

                <div
                  className="offer-bridge"
                  data-arrive="bridge"
                  data-bridge-surface="white"
                >
                  <span>Here is why businesses rely on that process.</span>
                  <OfferTrackedLink
                    href="#why"
                    eventName="offer_bridge_click"
                    parameters={{ target_section: "why" }}
                  >
                    <span>Why HexaKode</span>
                    <BridgeChevron />
                  </OfferTrackedLink>
                </div>
              </div>
            </section>

            {/* 4. WHY US */}
            <section
              id="why"
              data-offer-section="principles"
              className="offer-sec"
              style={{ paddingTop: 0 }}
            >
              <div className="offer-wrap">
                <ThreadNode />
                <span
                  className="offer-pill"
                  data-arrive=""
                  style={{ "--i": 0 } as CSSProperties}
                >
                  Why HexaKode
                </span>
                <h2
                  className="offer-h2"
                  data-arrive=""
                  style={{ "--i": 1 } as CSSProperties}
                >
                  Engineered to last, not just to launch.
                </h2>
                <p
                  className="offer-lede"
                  data-arrive=""
                  style={{ "--i": 2 } as CSSProperties}
                >
                  Good technology should quietly support your business for
                  years.
                </p>

                <div className="mt-12 flex flex-wrap gap-5">
                  <article
                    className="offer-card offer-dark offer-card-tools"
                    data-arrive=""
                    style={
                      {
                        flex: "1 1 340px",
                        justifyContent: "flex-start",
                        gap: "24px",
                        "--i": 0,
                      } as CSSProperties
                    }
                  >
                    <div className="relative z-[1] flex flex-col gap-[14px]">
                      <h3>Built with tools we trust</h3>
                      <p>
                        We choose the stack that fits your project, not the
                        other way round.
                      </p>
                    </div>
                    <div className="offer-chips relative z-[1]">
                      {TRUSTED_TOOLS.map((tool, index) => (
                        <span
                          key={tool}
                          className="offer-chip"
                          data-arrive="chip"
                          style={{ "--i": index } as CSSProperties}
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </article>

                  <div className="flex flex-[1.5_1_480px] flex-wrap gap-5">
                    <article
                      className="offer-card offer-card-why"
                      data-arrive=""
                      style={{ flex: "1 1 220px", "--i": 1 } as CSSProperties}
                    >
                      <div className="offer-tile">
                        <svg
                          aria-hidden="true"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#0A74AD"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            x="6.5"
                            y="2.5"
                            width="11"
                            height="19"
                            rx="2.5"
                          />
                          <path d="M10.5 18.5h3" />
                        </svg>
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Works on every screen</h3>
                      <p>
                        Responsive and accessible, so more of your customers can
                        use it comfortably.
                      </p>
                    </article>
                    <article
                      className="offer-card offer-card-why"
                      data-arrive=""
                      style={{ flex: "1 1 220px", "--i": 2 } as CSSProperties}
                    >
                      <div className="offer-tile">
                        <svg
                          aria-hidden="true"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#0A74AD"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
                          <path d="M9 12l2 2 4-4" />
                        </svg>
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Secure by default</h3>
                      <p>
                        Safe sign-in and sensible access rules keep your data
                        protected.
                      </p>
                    </article>
                    <article
                      className="offer-card offer-card-why"
                      data-arrive=""
                      style={{ flex: "1 1 220px", "--i": 3 } as CSSProperties}
                    >
                      <div className="offer-tile">
                        <svg
                          aria-hidden="true"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#0A74AD"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M8 7l-5 5 5 5" />
                          <path d="M16 7l5 5-5 5" />
                          <path d="M14 4l-4 16" />
                        </svg>
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Easy to maintain</h3>
                      <p>
                        Clean, documented work that can keep growing with your
                        business.
                      </p>
                    </article>
                    <article
                      className="offer-card offer-card-why"
                      data-arrive=""
                      style={{ flex: "1 1 220px", "--i": 4 } as CSSProperties}
                    >
                      <div className="offer-tile">
                        <svg
                          aria-hidden="true"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#0A74AD"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 3v18" />
                          <path d="M5 7h14" />
                          <path d="M5 7l-2.5 6a3 3 0 0 0 5 0z" />
                          <path d="M19 7l-2.5 6a3 3 0 0 0 5 0z" />
                        </svg>
                      </div>
                      <h3 style={{ fontSize: "20px" }}>Honest about scope</h3>
                      <p>
                        Clear costs and timelines, and a straight answer when
                        something is not the right fit.
                      </p>
                    </article>
                  </div>
                </div>

                <div className="offer-bridge" data-arrive="bridge">
                  <span>
                    Principles are easy to claim. Here is something we have
                    built.
                  </span>
                  <OfferTrackedLink
                    href="#work"
                    eventName="offer_bridge_click"
                    parameters={{ target_section: "work" }}
                  >
                    <span>See our work</span>
                    <BridgeChevron />
                  </OfferTrackedLink>
                </div>
              </div>
            </section>

            {/* 5. PROOF */}
            <section id="work" data-offer-section="work" className="offer-band">
              <div className="offer-wrap">
                <ThreadNode />
                <span
                  className="offer-pill"
                  data-arrive=""
                  style={
                    {
                      background: "#fff",
                      border: "1px solid #BFE3F3",
                      "--i": 0,
                    } as CSSProperties
                  }
                >
                  Our work
                </span>
                <h2
                  className="offer-h2"
                  data-arrive=""
                  style={{ "--i": 1 } as CSSProperties}
                >
                  One client, two products: a website and an operations app.
                </h2>
                <p
                  className="offer-lede"
                  data-arrive=""
                  style={{ "--i": 2 } as CSSProperties}
                >
                  REVOPZ Energy Systems, from public website to the factory
                  floor.
                </p>

                <div className="offer-grid">
                  {workCards.map((card, index) => (
                    <OfferWorkCard key={card.slug} card={card} index={index} />
                  ))}
                </div>

                <div
                  className="offer-bridge"
                  data-arrive="bridge"
                  data-bridge-surface="white"
                >
                  <span>
                    Want the same care for your business? Tell us what you
                    need.
                  </span>
                  <OfferTrackedLink
                    href="#quote"
                    eventName="offer_bridge_click"
                    parameters={{ target_section: "quote" }}
                  >
                    <span>Request your quote</span>
                    <BridgeChevron />
                  </OfferTrackedLink>
                </div>
              </div>
            </section>

            {/* The thread ends at the offer */}
            <div className="offer-wrap" style={{ height: "64px" }}>
              <ThreadNode mode="final" />
            </div>
          </div>

          {/* 6. GET YOUR QUOTE */}
          <section
            id="quote"
            data-offer-section="quote"
            style={{ padding: "0 24px 96px" }}
          >
            <div
              className="offer-onDark offer-quote-panel relative mx-auto flex max-w-[1200px] flex-wrap items-start gap-10 rounded-[32px]"
              data-arrive="panel"
              style={{
                padding: "clamp(24px, 5vw, 56px)",
                background:
                  "radial-gradient(60% 90% at 100% 0%, rgba(18,192,238,0.22), transparent 60%), linear-gradient(135deg, #0A1B33, #0B2C57)",
              }}
            >
              <svg
                aria-hidden="true"
                className="offer-quote-bg-hex"
                viewBox="-150 -150 300 300"
                style={{
                  position: "absolute",
                  right: "-60px",
                  bottom: "-80px",
                  width: "340px",
                  height: "340px",
                  pointerEvents: "none",
                }}
              >
                <polygon
                  points="0,-130 112,-65 112,65 0,130 -112,65 -112,-65"
                  fill="none"
                  stroke="#5CD6F2"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <polygon
                  points="0,-80 69,-40 69,40 0,80 -69,40 -69,-40"
                  fill="none"
                  stroke="#5CD6F2"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="offer-quote-left relative flex-[1_1_340px] max-w-[460px]">
                <span
                  className="offer-pill"
                  data-arrive=""
                  style={
                    {
                      background: "rgba(92,214,242,0.14)",
                      color: "#C4F1FB",
                      "--i": 0,
                    } as CSSProperties
                  }
                >
                  Get your quote
                </span>
                <h2
                  data-arrive=""
                  style={
                    {
                      margin: "16px 0 14px",
                      fontSize: "clamp(30px, 4.2vw, 46px)",
                      fontWeight: 600,
                      lineHeight: 1.1,
                      letterSpacing: "-0.03em",
                      color: "#fff",
                      "--i": 1,
                    } as CSSProperties
                  }
                >
                  Ready for your year-end upgrade?
                </h2>
                <div data-arrive="" style={{ "--i": 2 } as CSSProperties}>
                  <p
                    style={{
                      margin: "0 0 18px",
                      fontSize: "18px",
                      color: "#B9CBE0",
                    }}
                  >
                    Share a few details and we will reply with a customised
                    quote that includes your year-end offer.
                  </p>
                  <p
                    style={{
                      margin: "0 0 28px",
                      fontSize: "16px",
                      color: "#E8F1FA",
                    }}
                  >
                    We take on only as many projects as we can deliver well, so
                    each one gets proper attention.
                  </p>
                  <p className="m-0 mb-[6px] text-[16px] text-[#E8F1FA]">
                    Prefer WhatsApp?{" "}
                    <OfferTrackedLink
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      eventName="offer_whatsapp_click"
                      className="offer-quote-link"
                    >
                      Chat on WhatsApp
                    </OfferTrackedLink>
                  </p>
                  <p className="m-0 mb-[6px] text-[16px]">
                    <OfferTrackedLink
                      href={CONTACT_PHONE_HREF}
                      eventName="offer_phone_click"
                      className="offer-quote-link"
                    >
                      {CONTACT_PHONE_DISPLAY}
                    </OfferTrackedLink>
                  </p>
                  <p className="m-0 text-[16px]">
                    <OfferTrackedLink
                      href={CONTACT_EMAIL_HREF}
                      eventName="offer_email_click"
                      className="offer-quote-link"
                    >
                      {CONTACT_EMAIL}
                    </OfferTrackedLink>
                  </p>
                </div>
              </div>

              <div
                className="relative flex-[1_1_380px] max-w-[580px] min-h-[420px] rounded-[24px] bg-white text-[#0A1B33]"
                style={{ padding: "clamp(22px, 4vw, 34px)" }}
              >
                <OfferForm />
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

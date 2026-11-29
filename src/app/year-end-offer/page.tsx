import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Poppins, Zen_Dots, Kalam } from "next/font/google";
import "./offer.css";
import RiverBackground from "@/components/year-end-offer/RiverBackground";
import OfferStatus from "@/components/year-end-offer/OfferStatus";
import OfferForm from "@/components/year-end-offer/OfferForm";
import OfferPageTracker from "@/components/year-end-offer/OfferPageTracker";
import { TrackClick } from "@/lib/analytics";
import { OFFER_ID, OFFER_ROBOTS } from "@/config/year-end-offer";
import {
  WHATSAPP_URL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  CONTACT_EMAIL,
  CONTACT_EMAIL_HREF,
} from "@/constants/contact";

const poppins = Poppins({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-offer-poppins",
});

const zenDots = Zen_Dots({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-offer-zendots",
});

const kalam = Kalam({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-offer-kalam",
});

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
        alt: "HexaKode — Year-End Offer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Year-End Offer | HexaKode",
    description:
      "Special year-end offers on websites and mobile apps from a Kerala-based engineering team.",
    images: ["/og-image.png"],
  },
};

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Discovery call",
    description:
      "We learn about your business, your customers and what is not working today.",
  },
  {
    step: "2",
    title: "Scope and quote",
    description:
      "Clear deliverables, what is not included, and a customised quote. Domain, hosting and extras are listed separately.",
  },
  {
    step: "3",
    title: "Build, with updates",
    description:
      "You see progress along the way and can steer it before it is too late to change.",
  },
  {
    step: "4",
    title: "Test and launch",
    description: "Everything is tested first, then goes live once you approve it.",
  },
  {
    step: "5",
    title: "Handover and support",
    description:
      "You receive what we built, with maintenance and support available if you want it.",
  },
] as const;

const PRINCIPLES = [
  {
    title: "Works on every screen",
    description:
      "Responsive and accessible, so more of your customers can use it comfortably.",
  },
  {
    title: "Secure by default",
    description:
      "Proper sign-in, server-side checks and sensible access rules for your data.",
  },
  {
    title: "Easy to maintain",
    description:
      "Clean, documented work that can keep growing with your business.",
  },
  {
    title: "Honest about scope",
    description:
      "Clear costs and timelines, and a straight answer when something is not the right fit.",
  },
] as const;

export default function YearEndOfferPage() {
  return (
    <div
      className={`${poppins.variable} ${zenDots.variable} ${kalam.variable} offer-scope relative overflow-hidden leading-[1.6] font-[family-name:var(--font-offer-poppins)]`}
    >
      <OfferPageTracker />
      <RiverBackground />

      <div className="relative z-[1]">
        {/* NAV */}
        <header className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 pt-7 pb-0">
          <a
            href="#top"
            aria-label="HexaKode home"
            className="inline-flex items-center rounded-[14px] bg-[#F3FAFB] px-[18px] py-2"
          >
            <Image
              src="/logo.webp"
              alt="HexaKode. Code That Powers Growth"
              width={1024}
              height={1003}
              priority
              className="block h-[52px] w-auto"
            />
          </a>
          <TrackClick
            eventName="offer_cta_click"
            parameters={{ offer_id: OFFER_ID, placement: "nav" }}
          >
            <a
              href="#quote"
              className="offer-btn offer-btn-ghost inline-flex min-h-[44px] items-center rounded-full border border-[rgba(127,227,224,0.45)] px-5 text-[15px] font-medium text-[#E8F3F1]"
            >
              Request a quote
            </a>
          </TrackClick>
        </header>

        <main id="main-content">
          {/* HERO */}
          <section
            id="top"
            data-offer-section="hero"
            className="mx-auto flex min-h-[760px] max-w-[1200px] flex-col justify-center gap-8 px-6 pt-[72px] pb-[120px]"
          >
            <OfferStatus />

            <h1 className="m-0 max-w-[11ch] text-[clamp(44px,8.4vw,104px)] leading-none font-semibold tracking-[-0.035em]">
              Your business deserves a digital upgrade.
            </h1>

            <p className="m-0 max-w-[520px] text-[clamp(17px,2vw,20px)] text-[#B6CDD1]">
              Special year-end offers on websites and mobile apps from a Kerala-based
              engineering team. Tell us what you need and we will send a customised quote.
            </p>

            <div className="flex flex-wrap gap-[14px]">
              <TrackClick
                eventName="offer_cta_click"
                parameters={{ offer_id: OFFER_ID, placement: "hero" }}
              >
                <a
                  href="#quote"
                  className="offer-btn offer-btn-amber inline-flex min-h-[54px] items-center justify-center rounded-full bg-[#F4B860] px-[30px] text-[17px] font-semibold text-[#1A1206]"
                >
                  Request your quote
                </a>
              </TrackClick>
              <TrackClick
                eventName="offer_whatsapp_click"
                parameters={{ offer_id: OFFER_ID, placement: "hero" }}
              >
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="offer-btn offer-btn-ghost inline-flex min-h-[54px] items-center justify-center rounded-full border border-[rgba(127,227,224,0.45)] px-[28px] text-[17px] font-medium text-[#E8F3F1]"
                >
                  Chat on WhatsApp
                </a>
              </TrackClick>
            </div>

            <p className="m-0 mt-4 font-[family-name:var(--font-offer-kalam)] text-[24px] text-[#7FE3E0]">
              Code That Powers Growth
            </p>
          </section>

          {/* THREE WAYS TO UPGRADE THIS YEAR */}
          <section
            data-offer-section="services"
            className="mx-auto flex max-w-[1200px] flex-col gap-14 px-6 pt-10 pb-[120px]"
          >
            <div className="max-w-[620px]">
              <h2 className="m-0 mb-4 text-[clamp(30px,4.6vw,54px)] leading-[1.08] font-semibold tracking-[-0.028em]">
                Three ways to upgrade this year.
              </h2>
              <p className="m-0 text-[18px] text-[#B6CDD1]">
                Start with the one that matches where your business is today. We will help
                you choose if you are not sure.
              </p>
            </div>

            <article className="flex w-[min(520px,100%)] flex-col gap-[14px] self-start rounded-[22px] border border-[rgba(127,227,224,0.2)] bg-[rgba(8,30,40,0.9)] p-[30px]">
              <svg
                aria-hidden="true"
                width={40}
                height={40}
                viewBox="0 0 40 40"
                fill="none"
                stroke="#7FE3E0"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x={4} y={7} width={32} height={26} rx={4} />
                <path d="M4 14h32" />
                <circle cx={9} cy={10.5} r={0.8} fill="#7FE3E0" />
                <circle cx={13} cy={10.5} r={0.8} fill="#7FE3E0" />
                <path d="M10 22h10M10 27h16" />
              </svg>
              <h3 className="m-0 text-[26px] font-semibold tracking-[-0.02em]">
                Website launch
              </h3>
              <p className="m-0 text-[#B6CDD1]">
                A credible home online for a business that has no website yet, built to
                help customers find and trust you.
              </p>
              <p className="m-0 text-[15px] text-[#E8F3F1]">
                Landing pages, business and professional websites, and e-commerce websites.
              </p>
            </article>

            <article className="flex w-[min(520px,100%)] flex-col gap-[14px] self-end rounded-[22px] border border-[rgba(127,227,224,0.2)] bg-[rgba(8,30,40,0.9)] p-[30px]">
              <svg
                aria-hidden="true"
                width={40}
                height={40}
                viewBox="0 0 40 40"
                fill="none"
                stroke="#7FE3E0"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M33 17a13 13 0 0 0-23-5" />
                <path d="M10 5v7h7" />
                <path d="M7 23a13 13 0 0 0 23 5" />
                <path d="M30 35v-7h-7" />
              </svg>
              <h3 className="m-0 text-[26px] font-semibold tracking-[-0.02em]">
                Website revival
              </h3>
              <p className="m-0 text-[#B6CDD1]">
                Make an outdated site faster, easier to use on a phone, and better at
                turning visitors into enquiries.
              </p>
              <p className="m-0 text-[15px] text-[#E8F3F1]">
                Redesign, mobile responsiveness, UI and UX improvements, performance and
                SEO.
              </p>
            </article>

            <article className="flex w-[min(520px,100%)] flex-col gap-[14px] self-center rounded-[22px] border border-[rgba(127,227,224,0.2)] bg-[rgba(8,30,40,0.9)] p-[30px]">
              <svg
                aria-hidden="true"
                width={40}
                height={40}
                viewBox="0 0 40 40"
                fill="none"
                stroke="#7FE3E0"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x={11} y={3} width={18} height={34} rx={4} />
                <path d="M17 8h6" />
                <circle cx={20} cy={32} r={1.2} fill="#7FE3E0" />
              </svg>
              <h3 className="m-0 text-[26px] font-semibold tracking-[-0.02em]">
                Mobile app
              </h3>
              <p className="m-0 text-[#B6CDD1]">
                Android and iOS apps for your customers, or for running your own
                operations more smoothly.
              </p>
              <p className="m-0 text-[15px] text-[#E8F3F1]">
                Cross-platform apps, business and operational apps, cloud and API
                integrations.
              </p>
            </article>
          </section>

          {/* HOW A PROJECT FLOWS */}
          <section
            data-offer-section="process"
            className="mx-auto flex max-w-[1200px] flex-col gap-12 px-6 pt-10 pb-[120px]"
          >
            <div className="max-w-[620px] self-end text-left">
              <h2 className="m-0 mb-4 text-[clamp(30px,4.6vw,54px)] leading-[1.08] font-semibold tracking-[-0.028em]">
                How a project flows.
              </h2>
              <p className="m-0 text-[18px] text-[#B6CDD1]">
                No surprises. You know what is being built, what it costs and where it
                stands at every step.
              </p>
            </div>

            <ol className="m-0 flex list-none flex-wrap gap-5 p-0">
              {PROCESS_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="flex-[1_1_300px] rounded-[18px] border border-[rgba(127,227,224,0.2)] bg-[rgba(8,30,40,0.9)] p-[26px]"
                >
                  <p className="m-0 mb-2.5 text-[15px] font-semibold text-[#F4B860]">
                    {item.step}
                  </p>
                  <h3 className="m-0 mb-2 text-[21px] font-semibold">{item.title}</h3>
                  <p className="m-0 text-[#B6CDD1]">{item.description}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* BUILT TO LAST */}
          <section
            data-offer-section="principles"
            className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 pt-10 pb-[120px]"
          >
            <div className="max-w-[640px]">
              <h2 className="m-0 mb-4 text-[clamp(30px,4.6vw,54px)] leading-[1.08] font-semibold tracking-[-0.028em]">
                Built to last, not just to launch.
              </h2>
              <p className="m-0 text-[18px] text-[#B6CDD1]">
                Good technology should quietly support your business for years.
              </p>
            </div>

            <div className="flex max-w-[860px] flex-wrap gap-5">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="flex-[1_1_360px] rounded-[18px] border border-[rgba(127,227,224,0.2)] bg-[rgba(8,30,40,0.9)] p-[26px]"
                >
                  <h3 className="m-0 mb-2 text-[20px] font-semibold">{item.title}</h3>
                  <p className="m-0 text-[#B6CDD1]">{item.description}</p>
                </div>
              ))}
            </div>

            <p className="m-0 max-w-[640px] text-[15px] text-[#B6CDD1]">
              Our toolbox includes Next.js, React, Flutter, React Native, TypeScript,
              Firebase and Supabase. We choose what fits your project, not the other way
              round.
            </p>
          </section>

          {/* RECENT WORK */}
          <section
            data-offer-section="work"
            className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 pt-10 pb-[120px]"
          >
            <h2 className="m-0 max-w-[520px] self-end text-[clamp(30px,4.6vw,54px)] leading-[1.08] font-semibold tracking-[-0.028em]">
              Recent work.
            </h2>
            <div className="flex max-w-[860px] flex-wrap gap-5 self-end">
              <div className="flex flex-[0_1_560px] flex-col gap-2.5 rounded-[18px] border border-[rgba(127,227,224,0.2)] bg-[rgba(8,30,40,0.9)] p-[26px]">
                <h3 className="m-0 text-[21px] font-semibold">REVOPZ Energy Systems</h3>
                <p className="m-0 text-[#B6CDD1]">
                  A corporate website built with Next.js and Firebase, plus an internal
                  mobile app that helps run manufacturing operations.
                </p>
                <Link
                  href="/portfolio"
                  className="self-start text-[15px] text-[#7FE3E0] underline-offset-4 hover:underline"
                >
                  See our work on hexakode.in
                </Link>
              </div>
            </div>
          </section>

          {/* QUOTE FORM */}
          <section
            id="quote"
            data-offer-section="quote"
            className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-10 px-6 pt-10 pb-[120px]"
          >
            <div className="max-w-[460px] flex-[1_1_340px] pt-3">
              <h2 className="m-0 mb-4 text-[clamp(30px,4.6vw,54px)] leading-[1.08] font-semibold tracking-[-0.028em]">
                Tell us what you need.
              </h2>
              <p className="m-0 mb-5 text-[18px] text-[#B6CDD1]">
                Share a few details and we will reply with a customised quote that
                includes your year-end offer.
              </p>
              <p className="m-0 mb-7 text-[16px] text-[#E8F3F1]">
                We take on only as many projects as we can deliver well, so each one gets
                proper attention.
              </p>
              <p className="m-0 mb-1.5 text-[16px]">
                <TrackClick
                  eventName="offer_phone_click"
                  parameters={{ offer_id: OFFER_ID, placement: "quote" }}
                >
                  <a href={CONTACT_PHONE_HREF} className="no-underline hover:underline">
                    {CONTACT_PHONE_DISPLAY}
                  </a>
                </TrackClick>
              </p>
              <p className="m-0 text-[16px]">
                <TrackClick
                  eventName="offer_email_click"
                  parameters={{ offer_id: OFFER_ID, placement: "quote" }}
                >
                  <a href={CONTACT_EMAIL_HREF} className="no-underline hover:underline">
                    {CONTACT_EMAIL}
                  </a>
                </TrackClick>
              </p>
            </div>

            <div className="max-w-[600px] flex-[1_1_400px] rounded-[24px] border border-[rgba(127,227,224,0.28)] bg-[rgba(8,30,40,0.94)] p-8">
              <OfferForm />
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 border-t border-[rgba(127,227,224,0.18)] bg-[#061A23] px-6 pt-6 pb-12">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/"
              aria-label="HexaKode website"
              className="inline-flex items-center rounded-[14px] bg-[#F3FAFB] px-4 py-2"
            >
              <Image
                src="/logo.webp"
                alt="HexaKode. Code That Powers Growth"
                width={1024}
                height={1003}
                className="block h-[44px] w-auto"
              />
            </Link>
            <p className="m-0 text-[14px] text-[#9CB8BE]">Kerala, India</p>
          </div>
          <p className="m-0 text-[14px] text-[#9CB8BE]">
            <Link href="/" className="hover:underline">
              hexakode.in
            </Link>
            ,{" "}
            <a
              href="https://www.instagram.com/hexakode_tech"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Instagram
            </a>
            ,{" "}
            <Link href="/privacy-policy" className="hover:underline">
              Privacy
            </Link>{" "}
            and{" "}
            <Link href="/terms-of-service" className="hover:underline">
              Terms
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}

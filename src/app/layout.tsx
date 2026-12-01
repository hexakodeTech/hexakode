import type { Metadata, Viewport } from "next";
import { Poppins, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";

// ─── Font configuration ──────────────────────────────────────────────────────
const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hexakode.in"),
  title: "Web and Mobile App Development, Palakkad, Kerala | HexaKode",
  description:
    "HexaKode builds websites and mobile apps for businesses in Palakkad, Kerala, with UI/UX design and digital marketing services.",
  authors: [{ name: "HexaKode" }],
  openGraph: {
    title: "Web and Mobile App Development, Palakkad, Kerala | HexaKode",
    description:
      "HexaKode builds websites and mobile apps for businesses in Palakkad, Kerala, with UI/UX design and digital marketing services.",
    type: "website",
    url: "https://hexakode.in",
    siteName: "HexaKode",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HexaKode — Code That Powers Growth",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Web and Mobile App Development, Palakkad, Kerala | HexaKode",
    description:
      "HexaKode builds websites and mobile apps for businesses in Palakkad, Kerala, with UI/UX design and digital marketing services.",
    images: ["/og-image.png"],
  },
};


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

import { DemoModalProvider } from "@/components/common/DemoModal";
import { Toaster } from "sonner";
import AnalyticsProvider from "@/components/common/AnalyticsProvider";
import YearEndOfferPromotion from "@/components/year-end-offer/YearEndOfferPromotion";
import { getSitewideJsonLd, safeJsonLdStringify } from "@/lib/seo";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sitewideJsonLd = getSitewideJsonLd();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${jetbrainsMono.variable} h-full antialiased scroll-smooth`}
    >
      <head>
        <link rel="preconnect" href="https://fmgpntelhwanasrtvhoj.supabase.co" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify(sitewideJsonLd),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background font-sans text-on-background antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2.5 focus:bg-navy-dark focus:text-white focus:rounded-lg focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 font-medium text-sm transition-all"
        >
          Skip to main content
        </a>
        <DemoModalProvider>
          {children}
        </DemoModalProvider>
        <YearEndOfferPromotion />
        <Toaster position="bottom-right" richColors />
        <AnalyticsProvider />
        {/*
          Microsoft Clarity integration using Next.js's optimized <Script> component.
          - Why layout.tsx: Placed globally in the root layout to ensure the tracker loads
            on every page of the application without duplicating tracking code inside individual pages.
          - Why afterInteractive: Strategy ensures the script is fetched and executed after
            the page becomes interactive, preventing it from blocking the initial page render.
          - Duplicate initialization prevention: Next.js handles route navigation in a single-page
            app model and ensures the script loader runs once, avoiding multiple injections.
          - SSR Compatibility: Run safely on client only (injected dynamically after hydration).
        */}
        {process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID && (
          <Script
            id="microsoft-clarity"
            strategy="lazyOnload"
            dangerouslySetInnerHTML={{
              __html: `
                if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
                  (function(c,l,a,r,i,t,y){
                    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                  })(window, document, "clarity", "script", "${process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID}");
                }
              `,
            }}
          />
        )}
      </body>
    </html>
  );
}

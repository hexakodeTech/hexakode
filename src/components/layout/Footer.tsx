import React from "react";
import Link from "next/link";
import Image from "next/image";
import { GOOGLE_BUSINESS_PROFILE_URL } from "@/constants/contact";
import Brand from "../common/Brand";
import GoogleReviewCTA from "../common/GoogleReviewCTA";
import SocialLinks from "../common/SocialLinks";
import { getRecentPostsForFooter, FooterRecentPost } from "@/modules/blog/services/blog.service";

export type RecentPostItem = FooterRecentPost;

interface FooterProps {
  recentPosts?: RecentPostItem[];
}

export default async function Footer({ recentPosts: initialPosts }: FooterProps = {}) {
  const currentYear = new Date().getFullYear();
  let recentPosts: RecentPostItem[] = [];

  if (initialPosts) {
    recentPosts = initialPosts;
  } else {
    try {
      recentPosts = await getRecentPostsForFooter();
    } catch (err) {
      console.error("[Footer Recent Posts]", err);
      recentPosts = [];
    }
  }


  return (
    <footer className="bg-primary-container text-on-primary-container relative w-full border-t border-outline-variant/10">
      {/* Desktop/Tablet Footer (768px and above) */}
      <div className="hidden md:block">
        {/* 6-Column Grid: Brand 33% | Services 16% | Company 16% | Recent 16% | Legal 16% */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-gutter py-20 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
          
          {/* Branding & Socials — 50% of footer width */}
          <div className="flex flex-col items-start md:col-span-2">

            {/* Brand Identity: Logo | HexaKode + Tagline (two-column) */}
            <div className="flex items-center gap-5 mb-8">
              {/* Column 1: Logo mark */}
              <div className="relative w-12 h-12 shrink-0 self-center">
                <Image
                  src="/logo-icon.webp"
                  alt="HexaKode Logo"
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </div>

              {/* Column 2: Company name + tagline stacked */}
              <Brand variant="footer-desktop" />
            </div>

            {/* Business Location & Contact Details */}
            <div className="space-y-2 mb-6 font-body-sm text-body-sm text-on-primary-container/80">
              <div className="flex items-center gap-2">
                <span className="text-white/50 font-label-mono text-[11px] uppercase tracking-wider">Location:</span>
                <span className="text-white font-medium">Kerala, India</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/50 font-label-mono text-[11px] uppercase tracking-wider">Phone:</span>
                <a href="tel:+919539828694" className="hover:text-white transition-colors duration-200">
                  +91 95398 28694
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/50 font-label-mono text-[11px] uppercase tracking-wider">Email:</span>
                <a href="mailto:contact@hexakode.in" className="hover:text-white transition-colors duration-200">
                  contact@hexakode.in
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/50 font-label-mono text-[11px] uppercase tracking-wider">Website:</span>
                <a href="https://hexakode.in" className="hover:text-white transition-colors duration-200">
                  https://hexakode.in
                </a>
              </div>
              <div className="pt-1.5">
                <a
                  href={GOOGLE_BUSINESS_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#5dcafd] hover:text-white hover:underline transition-colors duration-200"
                >
                  <span>View Google Business Profile</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              </div>
            </div>
            <div className="flex gap-4">
              <SocialLinks variant="footer" gradientPrefix="footer-desktop" />
            </div>
            </div>

            {/* Services Links — 20% width */}
            <div>
              <p className="font-label-mono text-label-mono text-white mb-6 uppercase tracking-wider">
                Services
              </p>
              <ul className="space-y-4 font-body-sm text-body-sm">
                <li>
                  <Link href="/services/web-development" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Website Development
                  </Link>
                </li>
                <li>
                  <Link href="/services/mobile-app-development" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Mobile App Development
                  </Link>
                </li>
                <li>
                  <Link href="/services/ui-ux-design" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    UI/UX Design
                  </Link>
                </li>
                <li>
                  <Link href="/services/digital-marketing" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Digital Marketing
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company Links — 16% width */}
            <div>
              <p className="font-label-mono text-label-mono text-white mb-6 uppercase tracking-wider">
                Company
              </p>
              <ul className="space-y-4 font-body-sm text-body-sm text-left">
                <li>
                  <Link href="/about" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Portfolio
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Recent Posts — 16% width */}
            <div>
              <p className="font-label-mono text-label-mono text-white mb-6 uppercase tracking-wider">
                Recent Posts
              </p>
              <ul className="space-y-4 font-body-sm text-body-sm text-left">
                {recentPosts.length > 0 ? (
                  recentPosts.map((post) => (
                    <li key={post.id}>
                      <Link href={`/blog/${post.slug}`} className="text-on-primary-container/70 hover:text-white transition-colors duration-300 block line-clamp-2">
                        {post.title}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="text-on-primary-container/40 italic">No recent posts available.</li>
                )}
              </ul>
            </div>

            {/* Legal Links — 25% width */}
            <div>
              <p className="font-label-mono text-label-mono text-white mb-6 uppercase tracking-wider">
                Legal
              </p>
              <ul className="space-y-4 font-body-sm text-body-sm">
                <li>
                  <Link href="/privacy-policy" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms-of-service" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/cookie-policy" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>

          </div>

          {/* Bottom copyright bar */}
          <div className="px-margin-mobile md:px-margin-desktop py-8 border-t border-outline-variant/10 max-w-container-max mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="font-body-sm text-body-sm text-slate-400">
              &copy; {currentYear} HexaKode Engineering. All rights reserved.
            </p>
            <GoogleReviewCTA variant="link" />
          </div>
        </div>

        {/* Mobile Footer (Screens below 768px) */}
        <div className="block md:hidden px-margin-mobile py-10 max-w-md mx-auto">
          {/* SECTION 1 — BRAND AREA */}
          <div className="flex flex-col items-center text-center">
            <div className="relative w-12 h-12 mb-4">
              <Image
                src="/logo-icon.webp"
                alt="HexaKode Logo"
                fill
                sizes="48px"
                className="object-contain"
              />
            </div>
            <Brand variant="footer-mobile" />
            <p className="text-on-primary-container/70 max-w-sm mt-3 text-body-sm leading-relaxed">
              We build websites, mobile apps, and digital solutions that help businesses grow.
            </p>
          </div>

          {/* Brand → Social: 24px spacing */}
          <div className="w-full border-t border-outline-variant/10 my-3" />

          {/* SECTION 2 — SOCIAL LINKS */}
          <div className="flex justify-center items-center gap-4">
            <SocialLinks variant="footer" gradientPrefix="footer-mobile" className="justify-center" />
          </div>

          {/* Social → Quick Links: 32px spacing */}
          <div className="w-full border-t border-outline-variant/10 my-4" />

          {/* SECTION 3 — QUICK LINKS */}
          <div className="flex flex-col items-center">
            <p className="font-label-mono text-label-mono text-white mb-4 uppercase tracking-wider">
              Quick Links
            </p>
            <ul className="flex flex-col items-center space-y-4 font-body-sm text-body-sm">
              <li>
                <Link href="/" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/careers" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links → Services: 24px spacing */}
          <div className="w-full border-t border-outline-variant/10 my-3" />

          {/* SECTION 3.5 — SERVICES */}
          <div className="flex flex-col items-center">
            <p className="font-label-mono text-label-mono text-white mb-4 uppercase tracking-wider">
              Services
            </p>
            <ul className="flex flex-col items-center space-y-4 font-body-sm text-body-sm">
              <li>
                <Link href="/services/web-development" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Website Development
                </Link>
              </li>
              <li>
                <Link href="/services/mobile-app-development" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Mobile App Development
                </Link>
              </li>
              <li>
                <Link href="/services/ui-ux-design" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  UI/UX Design
                </Link>
              </li>
              <li>
                <Link href="/services/digital-marketing" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Digital Marketing
                </Link>
              </li>
            </ul>
          </div>

          {/* Services → Recent Posts: 24px spacing */}
          <div className="w-full border-t border-outline-variant/10 my-3" />

          {/* SECTION 3.6 — RECENT POSTS */}
          <div className="flex flex-col items-center">
            <p className="font-label-mono text-label-mono text-white mb-4 uppercase tracking-wider">
              Recent Posts
            </p>
            <ul className="flex flex-col items-center space-y-4 font-body-sm text-body-sm text-center px-4 w-full">
              {recentPosts.length > 0 ? (
                recentPosts.map((post) => (
                  <li key={post.id} className="w-full truncate max-w-xs">
                    <Link href={`/blog/${post.slug}`} className="text-on-primary-container/70 hover:text-white transition-colors duration-300 block truncate">
                      {post.title}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-on-primary-container/40 italic">No recent posts available.</li>
              )}
            </ul>
          </div>

          {/* Recent Posts → Legal: 24px spacing */}
          <div className="w-full border-t border-outline-variant/10 my-3" />

          {/* SECTION 4 — LEGAL */}
          <div className="flex flex-col items-center">
            <p className="font-label-mono text-label-mono text-white mb-4 uppercase tracking-wider">
              Legal
            </p>
            <ul className="flex flex-col items-center space-y-4 font-body-sm text-body-sm">
              <li>
                <Link href="/privacy-policy" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="text-on-primary-container/70 hover:text-white transition-colors duration-300">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal → Contact: 24px spacing */}
          <div className="w-full border-t border-outline-variant/10 my-3" />

          {/* SECTION 5 — CONTACT & LOCATION */}
          <div className="flex flex-col items-center text-center">
            <p className="font-label-mono text-label-mono text-white mb-4 uppercase tracking-wider">
              Contact &amp; Location
            </p>
            <div className="flex flex-col items-center space-y-2 font-body-sm text-body-sm text-on-primary-container/80">
              <div className="flex items-center gap-2">
                <span className="text-white/50 font-label-mono text-[11px] uppercase tracking-wider">Location:</span>
                <span className="text-white font-medium">Kerala, India</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/50 font-label-mono text-[11px] uppercase tracking-wider">Phone:</span>
                <a href="tel:+919539828694" className="hover:text-white transition-colors duration-200">
                  +91 95398 28694
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/50 font-label-mono text-[11px] uppercase tracking-wider">Email:</span>
                <a href="mailto:contact@hexakode.in" className="hover:text-white transition-colors duration-200">
                  contact@hexakode.in
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/50 font-label-mono text-[11px] uppercase tracking-wider">Website:</span>
                <a href="https://hexakode.in" className="hover:text-white transition-colors duration-200">
                  https://hexakode.in
                </a>
              </div>
              <div className="pt-2">
                <a
                  href={GOOGLE_BUSINESS_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#5dcafd] hover:text-white hover:underline transition-colors duration-200"
                >
                  <span>View Google Business Profile</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Contact → Copyright: 32px spacing */}
          <div className="w-full border-t border-outline-variant/10 my-4" />

          {/* SECTION 6 — COPYRIGHT */}
          <div className="flex flex-col items-center text-center pb-[calc(2rem+env(safe-area-inset-bottom,0px))] gap-3">
            <GoogleReviewCTA variant="link" />
            <p className="font-body-sm text-body-sm text-slate-400 leading-relaxed">
              &copy; {currentYear} HexaKode Engineering.<br />All Rights Reserved.
            </p>
          </div>
        </div>
    </footer>
  );
}


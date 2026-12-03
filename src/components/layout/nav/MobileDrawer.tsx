"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BlogLinkHint from "./BlogLinkHint";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Layers,
  LayoutGrid,
  BookOpen,
  Building2,
  Globe,
  Smartphone,
  Palette,
  Brain,
  Code,
  Info,
  Mail,
  Briefcase,
  TrendingUp,
} from "lucide-react";
import Brand from "../../common/Brand";
import PrimaryButton from "../../ui/PrimaryButton";
import MobileAccordion from "./MobileAccordion";
import SocialLinks from "../../common/SocialLinks";
import { cn } from "@/lib/utils";
import { useOfferState } from "@/lib/year-end-offer/useOfferState";
import { buildOfferHref } from "@/lib/year-end-offer/utm";
import { trackOfferNavClick } from "@/lib/year-end-offer/analytics";

const SERVICES_ITEMS = [
  { label: "Website Development", href: "/services/web-development", icon: Globe },
  { label: "Mobile Apps", href: "/services/mobile-app-development", icon: Smartphone },
  { label: "UI/UX Design", href: "/services/ui-ux-design", icon: Palette },
  { label: "Digital Marketing", href: "/services/digital-marketing", icon: TrendingUp },
  { label: "AI Solutions", href: "/services", icon: Brain, isFutureReady: true },
  { label: "Custom Software", href: "/services", icon: Code, isFutureReady: true },
];

const COMPANY_ITEMS = [
  { label: "About Us", href: "/about", icon: Info },
  { label: "Contact Us", href: "/contact", icon: Mail },
  { label: "Careers", href: "/careers", icon: Briefcase, isFutureReady: true },
];

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  pathname: string;
}

export default function MobileDrawer({ isOpen, onClose, pathname }: MobileDrawerProps) {
  const [openAccordion, setOpenAccordion] = useState<"services" | "company" | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Auto-focus close button when drawer opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Lock background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle ESC key and focus trap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const toggleAccordion = (menu: "services" | "company") => {
    setOpenAccordion((prev) => (prev === menu ? null : menu));
  };

  const isServicesActive = pathname.startsWith("/services");
  const isPortfolioActive = pathname === "/portfolio";
  const isBlogActive = pathname.startsWith("/blog");
  const isCompanyActive = pathname === "/about" || pathname === "/careers";
  const offerState = useOfferState();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay with Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[1100] bg-black/40 backdrop-blur-sm lg:hidden"
          />

          {/* Drawer Container */}
          <motion.div
            ref={drawerRef}
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 360 }}
            dragElastic={{ left: 0.05, right: 0.95 }}
            onDragEnd={(_, info) => {
              if (info.offset.x > 90 || info.velocity.x > 250) {
                onClose();
              }
            }}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 240 }}
            className="fixed inset-y-0 right-0 z-[1200] w-[85vw] max-w-[360px] bg-surface rounded-l-2xl shadow-2xl border-l border-outline-variant/30 lg:hidden flex flex-col justify-between overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="flex h-[56px] sm:h-[60px] items-center justify-between px-5 border-b border-outline-variant/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative w-8 h-8 shrink-0">
                  <Image
                    src="/logo-icon.png"
                    alt="HexaKode Logo"
                    fill
                    sizes="32px"
                    className="object-contain"
                  />
                </div>
                <Brand variant="navbar" />
              </div>
              <button
                ref={closeButtonRef}
                onClick={onClose}
                type="button"
                className="p-2 -mr-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer rounded-lg focus-visible:ring-2 focus-visible:ring-secondary/20 outline-none"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" aria-hidden="true" focusable="false" />
              </button>
            </div>

            {/* Scrollable Navigation Body */}
            <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-5" aria-label="Mobile Navigation Drawer">
              <div>
                <div className="px-3 text-xs font-bold tracking-widest uppercase text-slate-500 mb-2 select-none">
                  Navigation
                </div>

                <div className="space-y-1">
                  {/* Services Accordion */}
                  <MobileAccordion
                    title="Services"
                    icon={Layers}
                    isOpen={openAccordion === "services"}
                    onToggle={() => toggleAccordion("services")}
                    items={SERVICES_ITEMS}
                    pathname={pathname}
                    onCloseDrawer={onClose}
                    isParentActive={isServicesActive}
                  />

                  {/* Portfolio Link */}
                  <Link
                    href="/portfolio"
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 min-h-[52px] px-3.5 rounded-xl text-[16px] font-medium tracking-tight transition-all duration-200 border-l-2 select-none",
                      isPortfolioActive
                        ? "text-secondary bg-secondary/5 border-secondary font-semibold"
                        : "text-on-surface-variant hover:text-primary hover:bg-slate-50 border-transparent"
                    )}
                  >
                    <LayoutGrid className="w-4.5 h-4.5 text-secondary/80 shrink-0" />
                    <span>Portfolio</span>
                  </Link>

                  {/* Blog Link */}
                  <Link
                    href="/blog"
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 min-h-[52px] px-3.5 rounded-xl text-[16px] font-medium tracking-tight transition-all duration-200 border-l-2 select-none",
                      isBlogActive
                        ? "text-secondary bg-secondary/5 border-secondary font-semibold"
                        : "text-on-surface-variant hover:text-primary hover:bg-slate-50 border-transparent"
                    )}
                  >
                    <BookOpen className="w-4.5 h-4.5 text-secondary/80 shrink-0" />
                    <span>Blog</span>
                    <BlogLinkHint />
                  </Link>

                  {/* Company Accordion */}
                  <MobileAccordion
                    title="Company"
                    icon={Building2}
                    isOpen={openAccordion === "company"}
                    onToggle={() => toggleAccordion("company")}
                    items={COMPANY_ITEMS}
                    pathname={pathname}
                    onCloseDrawer={onClose}
                    isParentActive={isCompanyActive}
                  />

                  {/* Year-End Offer (live only) */}
                  {offerState === "live" && (
                    <Link
                      href={buildOfferHref()}
                      onClick={() => {
                        trackOfferNavClick("mobile_menu");
                        onClose();
                      }}
                      className="flex items-center gap-3 min-h-[52px] px-3.5 rounded-xl text-[16px] font-medium tracking-tight transition-all duration-200 border-l-2 border-transparent text-on-surface-variant hover:text-primary hover:bg-slate-50 select-none"
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F4B860]"
                      />
                      <span>Year-End Offer</span>
                    </Link>
                  )}
                </div>
              </div>
            </nav>

            {/* Sticky Bottom Panel */}
            <div className="border-t border-outline-variant/10 px-5 py-4 bg-surface/98 backdrop-blur-md sticky bottom-0 z-50 shrink-0">
              <PrimaryButton
                href="/contact#contact-form"
                variant="primary"
                onClick={onClose}
                className="w-full text-center min-h-[54px] text-[14px] font-bold uppercase tracking-wider rounded-xl shadow-lg bg-secondary text-white hover:bg-secondary/95 border-none"
              >
                Start Your Project
              </PrimaryButton>

              {/* Social Media Links */}
              <div className="flex items-center justify-center gap-2 mt-3.5">
                <a
                  href="mailto:contact@hexakode.in"
                  className="p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-on-surface-variant/80 hover:text-secondary transition-all flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
                  aria-label="Send email to HexaKode"
                >
                  <Mail className="w-4.5 h-4.5" aria-hidden="true" />
                </a>
                <SocialLinks variant="nav" iconClassName="w-4.5 h-4.5" className="gap-2" />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

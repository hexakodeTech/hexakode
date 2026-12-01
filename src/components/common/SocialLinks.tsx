"use client";

import React from "react";
import { SOCIAL_LINKS } from "@/constants/contact";
import { cn } from "@/lib/utils";
import { RenderSocialIcon } from "./SocialIcons";

export interface SocialLinksProps {
  variant?: "default" | "footer" | "nav" | "compact";
  isDark?: boolean;
  className?: string;
  iconClassName?: string;
  platforms?: string[];
  gradientPrefix?: string;
}

export default function SocialLinks({
  variant = "default",
  isDark = false,
  className,
  iconClassName,
  platforms,
  gradientPrefix = "social",
}: SocialLinksProps) {
  const links = platforms
    ? SOCIAL_LINKS.filter((l) => platforms.includes(l.iconName.toLowerCase()))
    : SOCIAL_LINKS;

  const getPlatformGlow = (iconName: string) => {
    switch (iconName.toLowerCase()) {
      case "facebook":
        return "hover:drop-shadow-[0_0_8px_rgba(24,119,242,0.6)]";
      case "instagram":
        return "hover:drop-shadow-[0_0_8px_rgba(214,36,159,0.6)]";
      case "twitter":
      case "x":
        return "hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]";
      case "linkedin":
        return "hover:drop-shadow-[0_0_8px_rgba(10,102,194,0.6)]";
      case "github":
        return "hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]";
      default:
        return "";
    }
  };

  if (variant === "footer") {
    return (
      <div className={cn("flex items-center gap-4 flex-wrap", className)}>
        {links.map((link) => {
          const glowClass = getPlatformGlow(link.iconName);
          return (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`HexaKode on ${link.platform}`}
              aria-label={`HexaKode on ${link.platform}`}
              className={cn(
                "transition-all duration-300 ease-out hover:scale-110 active:scale-95 will-change-transform hover:brightness-125 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden rounded-md p-1 flex items-center justify-center",
                glowClass
              )}
              style={{ color: link.color }}
            >
              <RenderSocialIcon
                iconName={link.iconName}
                className={iconClassName || "w-5 h-5"}
                useGradient={link.iconName.toLowerCase() === "instagram"}
                gradientId={`${gradientPrefix}-instagram-grad`}
              />
            </a>
          );
        })}
      </div>
    );
  }

  if (variant === "nav") {
    return (
      <div className={cn("flex items-center justify-center gap-3", className)}>
        {links.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            title={`HexaKode on ${link.platform}`}
            aria-label={`HexaKode on ${link.platform}`}
            className="p-2.5 rounded-full hover:bg-slate-100 text-on-surface-variant/80 hover:text-secondary transition-all flex items-center justify-center focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden"
          >
            <RenderSocialIcon
              iconName={link.iconName}
              className={iconClassName || "w-4.5 h-4.5"}
            />
          </a>
        ))}
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className={cn("flex items-center gap-2 flex-wrap", className)}>
        {links.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            title={`HexaKode on ${link.platform}`}
            aria-label={`HexaKode on ${link.platform}`}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200/80 bg-white text-slate-600 hover:text-primary hover:border-secondary/40 transition-all focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden shadow-xs"
          >
            <RenderSocialIcon
              iconName={link.iconName}
              className={iconClassName || "w-4 h-4"}
            />
          </a>
        ))}
      </div>
    );
  }

  // Default variant (used in cards / sidebar)
  return (
    <div className={cn("flex gap-4 flex-wrap", className)}>
      {links.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`HexaKode on ${link.platform}`}
          aria-label={`HexaKode on ${link.platform}`}
          className={cn(
            "w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-300 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden",
            isDark
              ? "glass-social-btn text-white/80 hover:text-white"
              : "bg-surface text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container hover:-translate-y-1 hover:shadow-premium-hover"
          )}
        >
          <RenderSocialIcon
            iconName={link.iconName}
            className={iconClassName || "w-5 h-5"}
          />
        </a>
      ))}
    </div>
  );
}

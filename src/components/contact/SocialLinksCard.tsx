import React from "react";
import { cn } from "../../lib/utils";
import SocialLinks from "../common/SocialLinks";

export default function SocialLinksCard({ isDark = false }: { isDark?: boolean }) {
  return (
    <div
      className={cn(
        "p-8 rounded-xl transition-all duration-300 ease-out border",
        isDark
          ? "glass-social-premium text-white border-0"
          : "glass-card text-on-background border border-outline-variant/10 shadow-sm"
      )}
    >
      <h3
        className={cn(
          "font-label-m-ono text-label-mono uppercase mb-6 tracking-wider transition-colors duration-500",
          isDark ? "text-slate-400" : "text-on-surface-variant"
        )}
      >
        Connect with us
      </h3>
      <SocialLinks variant="default" isDark={isDark} />
    </div>
  );
}

"use client";

import { useLinkStatus } from "next/link";
import { cn } from "@/lib/utils";

export default function BlogLinkHint({ className }: { className?: string }) {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block w-1.5 h-1.5 rounded-full bg-secondary transition-opacity duration-200 pointer-events-none",
        pending ? "opacity-100 delay-150 motion-safe:animate-pulse" : "opacity-0",
        className
      )}
    />
  );
}

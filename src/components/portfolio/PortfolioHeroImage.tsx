"use client";

import React, { useState } from "react";
import Image from "next/image";

interface PortfolioHeroImageProps {
  src?: string | null;
  alt: string;
}

export default function PortfolioHeroImage({ src, alt }: PortfolioHeroImageProps) {
  const [hasError, setHasError] = useState(false);
  const trimmedSrc = src?.trim() ?? "";

  if (!trimmedSrc || hasError) {
    return null;
  }

  return (
    <Image
      src={trimmedSrc}
      alt={alt}
      fill
      priority
      fetchPriority="high"
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1200px"
      quality={75}
      className="object-cover object-center z-0"
      onError={() => setHasError(true)}
    />
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";

interface OfferProjectImageProps {
  src: string | null;
  alt: string;
}

export default function OfferProjectImage({ src, alt }: OfferProjectImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || !src.trim() || failed) {
    return null;
  }

  return (
    <div
      className="relative w-full overflow-hidden rounded-[14px] bg-[#EAF5FC]"
      style={{ aspectRatio: "16 / 10" }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 560px, (min-width: 720px) 45vw, 100vw"
        loading="lazy"
        quality={75}
        className="offer-work-img object-cover object-top"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

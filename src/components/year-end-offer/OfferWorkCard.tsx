import type { CSSProperties } from "react";
import OfferProjectImage from "@/components/year-end-offer/OfferProjectImage";
import OfferTrackedLink from "@/components/year-end-offer/OfferTrackedLink";

export interface OfferWorkCardData {
  slug: string;
  title: string;
  description: string;
  chips: string[];
  imageUrl: string | null;
  imageAlt: string;
  iconKind: "web" | "mobile";
  placement: string;
}

export default function OfferWorkCard({
  card,
  index,
}: {
  card: OfferWorkCardData;
  index: number;
}) {
  return (
    <article
      className="offer-card offer-card-interactive"
      data-arrive=""
      style={{ flex: "1 1 340px", "--i": index } as CSSProperties}
    >
      <OfferProjectImage src={card.imageUrl} alt={card.imageAlt} />

      <div className="offer-tile">
        {card.iconKind === "mobile" ? (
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
          </svg>
        ) : (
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
        )}
      </div>

      <h3>{card.title}</h3>
      <p>{card.description}</p>
      <div className="offer-chips">
        {card.chips.map((chip) => (
          <span key={chip} className="offer-chip">
            {chip}
          </span>
        ))}
      </div>
      <OfferTrackedLink
        href={`/portfolio/${card.slug}`}
        eventName="offer_cta_click"
        parameters={{ placement: card.placement }}
        ariaLabel={`See this project on hexakode.in: ${card.title}`}
        className="offer-more"
      >
        See this project on hexakode.in
      </OfferTrackedLink>
    </article>
  );
}

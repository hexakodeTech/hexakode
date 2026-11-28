"use client";

import React from "react";
import Link from "next/link";
import { TeamMember } from "../../types/about";
import { LinkedInIcon } from "@/components/common/SocialIcons";

interface TeamMemberCardProps {
  member: TeamMember;
  showSocial?: boolean;
}

export default function TeamMemberCard({
  member,
  showSocial = true,
}: TeamMemberCardProps) {
  // Founder cards do not display social badges per design specification
  const hasSocial = showSocial && !member.isFounder && Boolean(member.socialUrl);

  return (
    <div className="group h-full flex flex-col bg-surface rounded-2xl border border-outline-variant/30 p-8 hover:border-secondary/40 hover:shadow-lg transition-all duration-300">
      <div className="flex items-center justify-between gap-4 mb-5">
        <span className="font-label-mono text-xs uppercase tracking-widest text-secondary font-semibold px-3 py-1 rounded-full bg-secondary-container/20 border border-secondary/20">
          {member.isFounder ? "Co-Founder" : "Team"}
        </span>

        {hasSocial && member.socialUrl && (
          <Link
            href={member.socialUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${member.name}'s LinkedIn profile`}
            className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-secondary hover:bg-secondary-container/20 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
          >
            <LinkedInIcon className="w-4 h-4" />
          </Link>
        )}
      </div>

      <h3 className="font-headline-sm text-headline-sm text-primary font-semibold tracking-tight mb-2">
        {member.name}
      </h3>

      <p className="font-label-mono text-xs uppercase tracking-wider text-on-surface-variant/90 mb-5 font-medium">
        {member.role}
      </p>

      {member.bio ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed mt-auto pt-4 border-t border-outline-variant/20">
          {member.bio}
        </p>
      ) : (
        <div className="mt-auto pt-4 border-t border-outline-variant/20">
          <span className="text-xs text-on-surface-variant/70 italic">
            HexaKode team member
          </span>
        </div>
      )}
    </div>
  );
}

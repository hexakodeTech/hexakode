"use client";

import { useId } from "react";

const RIVER_PATH =
  "M 840 -40 C 840 260 330 320 400 720 S 800 1120 580 1560 S 210 1960 420 2400 S 790 2760 560 3150 S 300 3560 500 3800 S 520 4000 500 4100";

export default function RiverBackground() {
  const maskId = useId();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 4400"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="-200"
          y="-200"
          width="1400"
          height="4800"
        >
          <path className="river-draw" pathLength={1} d={RIVER_PATH} />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <path
          className="river-rv"
          stroke="#3FC1C9"
          strokeOpacity={0.09}
          strokeWidth={150}
          d={RIVER_PATH}
        />
        <path
          className="river-rv"
          stroke="#3FC1C9"
          strokeOpacity={0.14}
          strokeWidth={64}
          d={RIVER_PATH}
        />
        <path
          className="river-rv"
          stroke="#7FE3E0"
          strokeOpacity={0.22}
          strokeWidth={18}
          d={RIVER_PATH}
        />
        <path
          className="river-rv river-f1"
          d={RIVER_PATH}
          transform="translate(-26 0)"
        />
        <path
          className="river-rv river-f1"
          d={RIVER_PATH}
          transform="translate(30 0)"
          style={{ animationDuration: "9s" }}
        />
        <path className="river-rv river-f2" d={RIVER_PATH} />
        <path
          className="river-rv river-d1"
          d={RIVER_PATH}
          transform="translate(8 0)"
        />
        <path
          className="river-rv river-d2"
          d={RIVER_PATH}
          transform="translate(-14 0)"
        />
      </g>
    </svg>
  );
}

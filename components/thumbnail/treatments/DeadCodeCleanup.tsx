"use client";

import { cn } from "@/lib/utils";
import type { TreatmentProps } from "../registry";

/** A schematic, not the production import graph. No animation loop required. */
export function CleanupGraph({
  pruned = false,
  highlight = false,
  thumbnail = false,
}: {
  pruned?: boolean;
  highlight?: boolean;
  thumbnail?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 360 228"
      role="img"
      aria-label="A live route keeps its modules. A retired route and its private modules can be removed together."
      className="size-full"
      fill="none"
    >
      <rect width="360" height="228" fill="#111614" />
      <g fontFamily="ui-monospace, monospace" fontSize="9" letterSpacing="1.3">
        <text x="24" y="29" fill="#9aa7a1">TRACE. VERIFY. PRUNE.</text>
        <text x="336" y="29" fill="#7fc3b1" textAnchor="end">−422 FILES</text>
      </g>

      <g stroke="#7fc3b1" strokeWidth="1.2">
        <path d="M105 87V112M59 139V112H151V139M105 112V151" strokeOpacity=".55" />
        <rect x="81" y="55" width="48" height="32" rx="7" fill="#1d2824" />
        <rect x="45" y="139" width="28" height="22" rx="5" fill="#18201d" />
        <rect x="91" y="151" width="28" height="22" rx="5" fill="#18201d" />
        <rect x="137" y="139" width="28" height="22" rx="5" fill="#18201d" />
        <path d="m100 66-5 5 5 5m10-10 5 5-5 5M53 147h12M53 153h7M99 159h12M99 165h7M145 147h12M145 153h7" strokeLinecap="round" />
      </g>

      <g
        data-retired-branch
        opacity={pruned ? 0 : 1}
        className={cn(
          "transition-[opacity,translate] duration-700 motion-reduce:transition-none",
          pruned && "translate-y-2 opacity-0",
          thumbnail && "group-focus-visible:translate-y-2 group-focus-visible:opacity-0",
        )}
        stroke={highlight ? "#d7ac88" : "#718078"}
        strokeWidth="1.2"
      >
        <path d="M255 87V112M209 139V112H301V139M255 112V151" strokeOpacity=".55" strokeDasharray="3 4" />
        <rect x="231" y="55" width="48" height="32" rx="7" fill="#18201d" />
        <rect x="195" y="139" width="28" height="22" rx="5" fill="#18201d" />
        <rect x="241" y="151" width="28" height="22" rx="5" fill="#18201d" />
        <rect x="287" y="139" width="28" height="22" rx="5" fill="#18201d" />
        <path d="m250 66-5 5 5 5m10-10 5 5-5 5M203 147h12M203 153h7M249 159h12M249 165h7M295 147h12M295 153h7" strokeLinecap="round" />
      </g>

      <g
        opacity={pruned ? 1 : 0}
        className={cn(
          "transition-opacity duration-700 motion-reduce:transition-none",
          pruned ? "opacity-100" : "opacity-0",
          thumbnail && "group-focus-visible:opacity-100",
        )}
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
      >
        <path d="m243 106 8 8 16-19" stroke="#7fc3b1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="255" y="138" fill="#9aa7a1" fontSize="10">less to maintain</text>
      </g>

      <g fontFamily="ui-monospace, monospace" fontSize="10" textAnchor="middle">
        <text x="105" y="195" fill="#7fc3b1">/live</text>
        <text x="255" y="195" fill="#9aa7a1">/retired</text>
      </g>
      <path d="M24 212h312" stroke="#26302c" />
    </svg>
  );
}

export default function DeadCodeCleanup({ active }: TreatmentProps) {
  return (
    <div className="absolute inset-0 bg-[#111614]">
      <CleanupGraph pruned={active} highlight thumbnail />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ACCENTS, type AccentKey } from "@/lib/theme.config";
import type { TreatmentProps } from "../registry";

const HANDSHAKE_SEQUENCE = [
  { delay: 250, step: 1 },
  { delay: 750, step: 2 },
  { delay: 1300, step: 3 },
  { delay: 1900, step: 4 },
  { delay: 2550, step: 5 },
  { delay: 3200, step: 6 },
  { delay: 3850, step: 7 },
];

function TerminalChrome({
  color,
  unlocked,
  width,
  height,
  children,
}: {
  color: string;
  unlocked: boolean;
  width: number;
  height: number;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{ width, height }}
      className="relative flex flex-col gap-1 overflow-hidden rounded-lg bg-[#0d1117] p-4 font-mono text-[11px] leading-relaxed text-[#c9d1d9] select-none"
    >
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f56]" />
          <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="size-2.5 rounded-full bg-[#27c93f]" />
          <span className="ml-2 text-[10px] tracking-wider text-[#8b949e] uppercase">
            mcp · oauth 2.1
          </span>
        </div>
        <span
          className="rounded px-1.5 py-0.5 text-[9px] font-semibold tracking-wider uppercase transition-colors duration-300"
          style={
            unlocked
              ? { backgroundColor: color, color: "#0d1117" }
              : { backgroundColor: "rgba(255,255,255,0.06)", color: "#8b949e" }
          }
        >
          {unlocked ? "typ=agent" : "401 gate"}
        </span>
      </div>

      <div>
        <span style={{ color }}>agent@fleet</span>
        <span className="text-[#79c0ff]"> ~ $</span> mcp connect /fleet
      </div>

      {children}

      <div className="pointer-events-none absolute right-3.5 bottom-3.5 opacity-80 transition-opacity duration-300">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke={unlocked ? color : "#6e7681"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          {unlocked ? (
            <path d="M7 11V7a5 5 0 0 1 9.9-1" />
          ) : (
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          )}
        </svg>
      </div>
    </div>
  );
}

function LiveHandshake({
  color,
  width,
  height,
}: {
  color: string;
  width: number;
  height: number;
}) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timeouts = HANDSHAKE_SEQUENCE.map(({ delay, step: nextStep }) =>
      window.setTimeout(() => setStep(nextStep), delay),
    );
    return () => {
      timeouts.forEach(window.clearTimeout);
    };
  }, []);

  return (
    <TerminalChrome
      color={color}
      unlocked={step >= 7}
      width={width}
      height={height}
    >
      {step >= 1 && (
        <div className="mt-1 text-[#8b949e]">&gt; POST /mcp (no token)</div>
      )}
      {step >= 2 && (
        <div className="text-[#f85149]">
          &lt; 401 WWW-Authenticate: resource_metadata=…
        </div>
      )}
      {step >= 3 && (
        <div className="mt-1 text-[#d2a8ff]">
          [oauth] discovering metadata + DCR (PKCE S256)
        </div>
      )}
      {step >= 4 && (
        <div className="text-[#d2a8ff]">
          [oidc] bouncing through company SSO handoff…
        </div>
      )}
      {step >= 5 && (
        <div className="text-[#56d364]">
          [token] ✓ minted 12h token (typ=agent, read)
        </div>
      )}
      {step >= 6 && (
        <div className="mt-1 text-[#8b949e]">
          &gt; POST /mcp tools/call (Bearer ****)
        </div>
      )}
      {step >= 7 && (
        <div className="flex items-center gap-2 text-[#56d364]">
          <span>&lt; 200 OK</span>
          <span
            className="animate-pulse rounded px-1.5 py-0.5 text-[10px] font-bold text-[#0d1117]"
            style={{ backgroundColor: color }}
          >
            CONNECTED
          </span>
        </div>
      )}
    </TerminalChrome>
  );
}

export default function AgentAuth({
  active,
  width,
  height,
  accent,
}: TreatmentProps) {
  const safeAccent: AccentKey =
    accent && accent in ACCENTS ? accent : "terracotta";
  const color = ACCENTS[safeAccent].dark;

  if (active) {
    return <LiveHandshake color={color} width={width} height={height} />;
  }

  return (
    <TerminalChrome color={color} unlocked={false} width={width} height={height}>
      <div className="mt-1 text-[#8b949e]">&gt; POST /mcp (no token)</div>
      <div className="text-[#f85149]">
        &lt; 401 WWW-Authenticate: resource_metadata=…
      </div>
      <div className="mt-1 text-[#d2a8ff]">
        [oauth] discover → dcr → sso handoff → pkce
      </div>
      <div className="text-[#8b949e]">
        [ready] hover to run 9-step handshake
      </div>
    </TerminalChrome>
  );
}

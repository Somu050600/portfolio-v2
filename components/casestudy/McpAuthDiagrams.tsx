import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { caseStudyArtifact } from "./case-study-classes";

function DiagramFrame({
  title,
  summary,
  children,
}: {
  title: string;
  summary?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cn("not-prose", caseStudyArtifact)} data-cs-artifact>
      <div className="@container overflow-hidden rounded-xl border border-border-color bg-surface p-4">
        <p className="mb-4 font-mono text-metadata tracking-[0.15em] text-ink-faint uppercase">
          {title}
        </p>
        {summary && <p className="sr-only">{summary}</p>}
        {children}
      </div>
    </figure>
  );
}

const arrowHeads = {
  down: "border-x-4 border-t-6 border-x-transparent border-t-ink-dim",
  left: "border-y-4 border-r-6 border-y-transparent border-r-ink-dim",
  right: "border-y-4 border-l-6 border-y-transparent border-l-ink-dim",
};

function ArrowHead({
  direction,
  className,
}: {
  direction: keyof typeof arrowHeads;
  className?: string;
}) {
  return (
    <span className={cn("absolute size-0", arrowHeads[direction], className)} />
  );
}

function DownArrow({ label, className }: { label?: string; className: string }) {
  return (
    <div className={cn("relative", className)} aria-hidden>
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink-dim" />
      <ArrowHead direction="down" className="bottom-0 left-1/2 -translate-x-1/2" />
      {label && (
        <span className="absolute top-3.5 left-[calc(50%+10px)] font-mono text-metadata text-ink-dim">
          {label}
        </span>
      )}
    </div>
  );
}

function Node({
  title,
  lines = [],
  className,
}: {
  title: string;
  lines?: string[];
  className: string;
}) {
  return (
    <div
      className={cn(
        "relative flex min-w-0 flex-col justify-center gap-1 rounded-lg border border-border-color bg-elevated px-2.5 py-2.5 @min-[600px]:px-3",
        className,
      )}
    >
      <p className="text-sm leading-snug font-medium text-ink">{title}</p>
      {lines.map((line) => (
        <p key={line} className="font-mono text-metadata text-ink-dim">
          {line}
        </p>
      ))}
    </div>
  );
}

const leftLane = "col-start-2";
const rightLane = "col-start-4";

export function McpAuthArchitectureDiagram() {
  return (
    <DiagramFrame
      title="Architecture"
      summary="The MCP client calls the MCP endpoint with a bearer token, and the endpoint reuses the existing fleet service layer. The OAuth client calls the OAuth facade, which uses the company SSO for OIDC login and hands off to the existing SSO login. That login keeps its short-lived state in Redis."
    >
      <div className="grid grid-cols-[10px_minmax(0,1fr)_12px_minmax(0,1fr)_10px_24px] @min-[600px]:grid-cols-[14px_minmax(0,1fr)_20px_minmax(0,1fr)_14px_60px_116px]">
        <div
          className="col-span-5 col-start-1 row-span-2 row-start-1 rounded-xl border border-border-color"
          aria-hidden
        />
        <div className="col-span-3 col-start-2 row-start-1 py-3 text-center">
          <p className="text-sm font-medium text-ink">AI agent</p>
          <p className="font-mono text-metadata text-ink-dim">
            terminal / web chat assistant
          </p>
        </div>
        <Node
          title="MCP client"
          className={cn(leftLane, "row-start-2 mb-3 text-center")}
        />
        <Node
          title="OAuth client"
          className={cn(rightLane, "row-start-2 mb-3 text-center")}
        />

        <div className="col-start-1 row-start-3 h-8" aria-hidden />
        <div
          className="col-span-5 col-start-1 row-span-4 row-start-4 rounded-xl border border-border-color"
          aria-hidden
        />
        <p className="col-span-3 col-start-2 row-start-4 py-3 text-center text-sm font-medium text-ink">
          API gateway <span className="@max-[320px]:block">(Go)</span>
        </p>
        <DownArrow
          label="bearer"
          className={cn(leftLane, "row-span-2 row-start-3 -mt-3")}
        />
        <DownArrow className={cn(rightLane, "row-span-2 row-start-3 -mt-3")} />

        <Node
          title="MCP endpoint"
          lines={["resource server", "9 read tools"]}
          className={cn(leftLane, "row-start-5")}
        />
        <Node
          title="OAuth facade"
          lines={["discovery docs", "/register (DCR)", "/authorize", "/token"]}
          className={cn(rightLane, "row-start-5")}
        />

        <DownArrow
          label="reuse"
          className={cn(leftLane, "row-start-6 h-11")}
        />
        <DownArrow
          label="handoff"
          className={cn(rightLane, "row-start-6 h-11")}
        />

        <Node
          title="Existing fleet service layer"
          className={cn(leftLane, "row-start-7 mb-3")}
        />
        <Node
          title="Existing SSO login"
          lines={["+ staff tokens"]}
          className={cn(rightLane, "row-start-7 mb-3")}
        />

        <DownArrow className={cn(rightLane, "row-start-8 -mt-3 h-11")} />
        <Node
          title="Redis"
          lines={["login state, one-time codes, revocation cutoffs"]}
          className="col-span-5 col-start-1 row-start-9"
        />

        <div
          className="relative col-span-2 col-start-5 row-start-5 hidden h-px self-center bg-ink-dim @min-[600px]:block"
          aria-hidden
        >
          <ArrowHead direction="right" className="top-1/2 right-0 -translate-y-1/2" />
          <span className="absolute right-0 bottom-1.5 w-15 text-center font-mono text-metadata text-ink-dim">
            OIDC login
          </span>
        </div>
        <div
          className="relative col-span-2 col-start-5 row-span-6 row-start-5 mt-6 mr-3 rounded-tr-lg border-t border-r border-ink-dim @min-[600px]:hidden"
          aria-hidden
        >
          <ArrowHead direction="down" className="-right-[4.5px] bottom-0" />
        </div>
        <span
          className="col-span-5 col-start-1 row-start-10 flex h-10 items-center justify-end font-mono text-metadata text-ink-dim @min-[600px]:hidden"
          aria-hidden
        >
          OIDC login
        </span>
        <Node
          title="Company SSO"
          lines={["OIDC"]}
          className="col-span-6 col-start-1 row-start-11 @min-[600px]:col-span-1 @min-[600px]:col-start-7 @min-[600px]:row-start-5 @min-[600px]:self-center @min-[600px]:text-center"
        />
      </div>
    </DiagramFrame>
  );
}

type Message = {
  from: "Agent" | "Gateway" | "SSO";
  to: "Agent" | "Gateway" | "SSO";
  label: string;
  detail?: string;
  note?: { step: number; text: string; rfc?: number };
};

const handshake: Message[][] = [
  [
    { from: "Agent", to: "Gateway", label: "POST /mcp", detail: "no token" },
    {
      from: "Gateway",
      to: "Agent",
      label: "401 + WWW-Authenticate",
      detail: "resource_metadata=…, scope",
      note: { step: 1, text: "challenge", rfc: 9728 },
    },
    {
      from: "Agent",
      to: "Gateway",
      label: "GET protected-resource metadata",
      note: { step: 2, text: "“who issues tokens for me”" },
    },
    {
      from: "Agent",
      to: "Gateway",
      label: "GET auth-server metadata",
      note: { step: 3, text: "endpoints, PKCE S256", rfc: 8414 },
    },
    {
      from: "Agent",
      to: "Gateway",
      label: "POST /register",
      note: { step: 4, text: "dynamic registration", rfc: 7591 },
    },
    { from: "Gateway", to: "Agent", label: "client_id" },
  ],
  [
    {
      from: "Agent",
      to: "Gateway",
      label: "browser → /authorize",
      detail: "code_challenge, resource",
      note: {
        step: 5,
        text: "PKCE challenge, state, resource indicator",
        rfc: 8707,
      },
    },
    {
      from: "Gateway",
      to: "SSO",
      label: "agent request tucked into the SSO login attempt",
    },
    { from: "SSO", to: "SSO", label: "user signs in" },
    {
      from: "SSO",
      to: "Gateway",
      label: "existing SSO callback",
      note: { step: 6, text: "handoff: mint one-time code" },
    },
    {
      from: "Gateway",
      to: "Agent",
      label: "302 redirect_uri",
      detail: "?code&state&iss",
      note: { step: 7, text: "issuer echo", rfc: 9207 },
    },
  ],
  [
    {
      from: "Agent",
      to: "Gateway",
      label: "POST /token",
      detail: "code + verifier",
      note: { step: 8, text: "single-use, PKCE-verified" },
    },
    { from: "Gateway", to: "Agent", label: "12h access token" },
  ],
  [
    {
      from: "Agent",
      to: "Gateway",
      label: "POST /mcp",
      detail: "tools/call",
      note: { step: 9, text: "verify type, role, cutoff" },
    },
    { from: "Gateway", to: "Agent", label: "structured result" },
  ],
];

function MessageArrow({ message }: { message: Message }) {
  const { from, to, label, detail } = message;
  const pointsRight = from === "Agent" || to === "SSO";

  return (
    <div className="flex flex-col gap-1.5">
      <div className="px-2.5 font-mono text-metadata wrap-anywhere">
        <span className="sr-only">
          {from} to {to}:{" "}
        </span>
        <p className="text-ink">{label}</p>
        {detail && <p className="text-ink-dim">{detail}</p>}
      </div>
      <div className="relative h-px bg-ink-dim" aria-hidden>
        <ArrowHead
          direction={pointsRight ? "right" : "left"}
          className={cn(
            "top-1/2 -translate-y-1/2",
            pointsRight ? "right-0" : "left-0",
          )}
        />
      </div>
    </div>
  );
}

function HandshakeRow({
  message,
  startsPhase,
}: {
  message: Message;
  startsPhase: boolean;
}) {
  const { from, to, label, note } = message;
  const withSso = from === "SSO" || to === "SSO";

  return (
    <li className={cn("grid grid-cols-2 items-end", startsPhase && "mt-5")}>
      <div>{!withSso && <MessageArrow message={message} />}</div>
      <div className="flex flex-col gap-3">
        {from === to ? (
          <p className="pr-2.5 text-right font-mono text-metadata text-ink">
            {label}
          </p>
        ) : (
          withSso && <MessageArrow message={message} />
        )}
        {note && (
          <div className="flex items-start gap-2 pr-2 pl-3 font-mono text-metadata @min-[600px]:pl-5">
            <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full border border-accent text-[10px] leading-none text-ink tabular-nums">
              {note.step}
            </span>
            <p className="min-w-0 pt-px text-ink-dim">
              {note.text}
              {note.rfc && (
                <span className="block text-ink-faint">RFC {note.rfc}</span>
              )}
            </p>
          </div>
        )}
      </div>
    </li>
  );
}

export function McpAuthHandshakeDiagram() {
  return (
    <DiagramFrame title="The Handshake, End to End">
      <div className="[--lane:18px] @min-[600px]:[--lane:30px]">
        <div className="grid grid-cols-3 text-sm font-medium text-ink" aria-hidden>
          {["Agent", "Gateway", "SSO"].map((actor) => (
            <span
              key={actor}
              className="w-fit rounded-md border border-border-color bg-elevated px-2 py-1 first:justify-self-start last:justify-self-end nth-2:justify-self-center @min-[600px]:px-3"
            >
              {actor}
            </span>
          ))}
        </div>
        <div className="relative px-(--lane) pt-5 pb-3">
          <span className="absolute inset-y-0 left-(--lane) w-px bg-border-color" aria-hidden />
          <span className="absolute inset-y-0 left-1/2 w-px bg-border-color" aria-hidden />
          <span className="absolute inset-y-0 right-(--lane) w-px bg-border-color" aria-hidden />
          <ol className="relative flex flex-col gap-4">
            {handshake.flatMap((group, groupIndex) =>
              group.map((message, index) => (
                <HandshakeRow
                  key={`${groupIndex}-${index}`}
                  message={message}
                  startsPhase={groupIndex > 0 && index === 0}
                />
              )),
            )}
          </ol>
        </div>
      </div>
    </DiagramFrame>
  );
}

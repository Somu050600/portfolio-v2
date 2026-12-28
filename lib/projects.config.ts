export type Category = "pro" | "creative" | "more";
export type Status = "SHIPPED" | "INTERNSHIP" | "IN PROGRESS" | "OPEN SOURCE";
export type Accent = "blue" | "teal" | "orange" | "green" | "neutral";

import type { Thumbnail } from "./thumbnail";

export type Block =
  | { type: "paragraph"; text: string; emphasis?: string[] }
  | {
      type: "image";
      src: string;
      alt: string;
      caption?: string;
      height?: number;
    }
  | { type: "callout"; accent: Accent; text: string }
  | {
      type: "list";
      ordered?: boolean;
      items: { num?: string; title?: string; text: string }[];
    }
  | { type: "metrics"; items: { value: string; label: string }[] }
  | {
      type: "diagram";
      kind:
        | "token-mismatch"
        | "compliance-pipeline"
        | "dual-render"
        | "memory-blowup"
        | "vt-approaches"
        | "photography-pipeline"
        | "photo-delivery"
        | "mcp-auth-architecture"
        | "mcp-auth-handshake";
    }
  | { type: "demo"; id: string; caption?: string }
  | { type: "vtlab" };

export interface CaseStudySection {
  id: string;
  heading: string;
  blocks: Block[];
}

/**
 * Three lines at the top of a long-form study: a skimmer who bounces at
 * section two still leaves with the thesis.
 */
export interface CaseStudyGlance {
  problem: string;
  decision: string;
  outcome: string;
}

export interface CaseStudy {
  tagline: string;
  tags: string[];
  hero: { image?: string; accent: Accent };
  glance?: CaseStudyGlance;
  sections: CaseStudySection[];
}

export interface Project {
  slug: string;
  /**
   * Printed as `No. NN` on the card and the case study. Position, not identity:
   * derived from the order of `projectDefinitions` below, so reordering or
   * dropping an entry renumbers the set instead of leaving gaps.
   */
  number: number;
  title: string;
  description?: string;
  category: Category;
  role: string;
  team: string;
  shipped: string;
  status: Status | Status[];
  tech: string[];
  tilt?: number;
  thumbnail?: Thumbnail;
  external?: boolean;
  href?: string;
  note?: string;
  caseStudy?: CaseStudy;
}

type ProjectDefinition = Omit<Project, "number">;

/**
 * Source order is the printed order. Index work first (the grid reads it in
 * this sequence), then the compact "More" list.
 */
const projectDefinitions: ProjectDefinition[] = [
  // ── Primary work ──────────────────────────────────────────────────────────
  {
    slug: "compliance-reporting",
    title: "Compliance Reporting Platform",
    category: "pro",
    role: "Frontend Engineer",
    team: "Compliance Engineering",
    shipped: "2025",
    status: "SHIPPED",
    tech: ["Next.js", "TypeScript", "Go", "chromedp", "SSR", "Print CSS"],
    tilt: 0.8,
    thumbnail: {
      kind: "ascii",
      alt: "ASCII render of the compliance reporting pipeline",
      accent: "blue",
    },
    caseStudy: {
      tagline:
        "The report looked like the product. Then real customer data showed that rendering architecture and execution architecture were two different decisions.",
      tags: ["Next.js", "chromedp", "SSR", "Print CSS"],
      hero: { accent: "blue" },
      glance: {
        problem:
          "Customer-facing compliance reports had to look like the product (branded, paginated, previewable), and the backend was primarily Go.",
        decision:
          "Compose the document in the existing Next.js frontend and use Chromium's print pipeline as the renderer, behind a short-lived token on an SSR route.",
        outcome:
          "The document architecture solved the problem; the deployment model did not contain the workload. Automated generation was rolled back and never re-enabled.",
      },
      sections: [
        {
          id: "the-product-requirement",
          heading: "The PDF Looked Like a Product",
          blocks: [
            {
              type: "paragraph",
              text: "The hard part was never writing bytes into a .pdf file. Aurva needed customer-facing compliance reports with branded title pages, status summaries, severity badges, long violation tables, framework breakdowns, appendices, a table of contents, timestamps, and page numbers. Customers also needed to preview the document before exporting it.",
            },
            {
              type: "paragraph",
              text: "This was greenfield work. The backend was primarily Go, so the first architectural decision was whether the document should become a backend-owned template system or a real frontend surface rendered through the browser.",
              emphasis: ["greenfield work"],
            },
            {
              type: "callout",
              accent: "blue",
              text: "The question was not “Which PDF library?” It was “Where should the report's presentation system live?”",
            },
          ],
        },
        {
          id: "the-architecture-decision",
          heading: "Let the Frontend Render It Once",
          blocks: [
            {
              type: "paragraph",
              text: "I proposed building the report in the existing Next.js frontend and using Chromium's print pipeline as the document renderer. Aurva already had typography, color tokens, tables, badges, icons, and spacing conventions there. Rebuilding those primitives in Go would have created a second presentation system that could drift every time the product design changed.",
              emphasis: [
                "building the report in the existing Next.js frontend",
              ],
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  num: "01",
                  title: "Reuse the visual language",
                  text: "Compose reports from the frontend design system instead of approximating the Figma work in a separate backend template stack.",
                },
                {
                  num: "02",
                  title: "Keep the preview real",
                  text: "Make the rendering URL a useful browser document with scrolling and anchor navigation, not an invisible intermediate artifact.",
                },
                {
                  num: "03",
                  title: "Print the same semantic tree",
                  text: "Use @media print and paged-media CSS to turn that HTML into an A4 document rather than maintaining a second PDF-only composition.",
                },
              ],
            },
            {
              type: "paragraph",
              text: "The result was template-driven, component-based report composition, not a universal schema renderer. That boundary kept the system concrete enough to match the approved layouts while still sharing the parts that were actually common.",
            },
          ],
        },
        {
          id: "the-rendering-route",
          heading: "SSR as Rendering Infrastructure",
          blocks: [
            {
              type: "paragraph",
              text: "The backend created a very short-lived token and opened a special route shaped like /reports/compliance?reportId=…&token=…. The route intentionally did not depend on a normal logged-in browser session. getServerSideProps read the parameters, fetched the serialized report payload with the token, parsed it, and rendered the document on the server.",
              emphasis: ["getServerSideProps"],
            },
            {
              type: "paragraph",
              text: "SSR mattered because the page's machine consumer was a headless browser. Chromium received substantially rendered HTML instead of booting a client shell, fetching data, waiting for React state, waiting for layout, and only then entering the print pipeline.",
              emphasis: ["machine consumer was a headless browser"],
            },
            {
              type: "paragraph",
              text: "At the time, Aurva did not yet have RBAC. The historical token was generic and short-lived, not narrowly scoped to one report permission. That was a pragmatic control for the original system, but it is not the authorization model I would design today.",
            },
            {
              type: "callout",
              accent: "orange",
              text: "Short-lived is not the same as least-privilege. The route reduced exposure time; it did not make the token report-scoped.",
            },
          ],
        },
        {
          id: "the-document-system",
          heading: "One Domain, Five Report Projections",
          blocks: [
            {
              type: "paragraph",
              text: "The shared outer document rendered the report title, header, table of contents, page rules, and common layouts. TemplateType then selected the major summary, compliance, and appendix sections for DEFAULT, OWNER_WISE, INDIVIDUAL_OWNER_WISE, CLOUD_WISE, or INDIVIDUAL_CLOUD_WISE reports.",
              emphasis: ["TemplateType"],
            },
            {
              type: "demo",
              id: "compliance-report-views",
              caption:
                "Synthetic data only. Switch the projection to see one compliance result reorganized for three different readers.",
            },
            {
              type: "list",
              items: [
                {
                  title: "Framework",
                  text: "Compliance overview, framework sections, and a unified violation appendix.",
                },
                {
                  title: "Cloud",
                  text: "Overall and cloud summaries, per-cloud compliance, and cloud-wise appendices.",
                },
                {
                  title: "Owner",
                  text: "Overall and user summaries, per-owner compliance, and owner-wise violation details.",
                },
              ],
            },
            {
              type: "paragraph",
              text: "The table of contents was built independently from the rendered document, although both consumed the same TemplateType and ordered data. TOC numbers came from array indices; body headings mixed CSS counters with manually rendered numbers. Anchors such as cloud-compliance-aws kept the browser document navigable, but there was no single document tree preventing numbering or structure from drifting.",
            },
          ],
        },
        {
          id: "two-render-modes",
          heading: "Two Render Modes, One HTML Tree",
          blocks: [
            {
              type: "diagram",
              kind: "dual-render",
            },
            {
              type: "paragraph",
              text: "On screen, the report behaved like a document viewer: scrollable white pages, subtle shadows, and anchor-based TOC navigation. In print, @media print removed the screen treatment, enabled an A4-aware layout, revealed the fixed header, and activated page-break rules.",
              emphasis: ["@media print"],
            },
            {
              type: "list",
              items: [
                {
                  title: "Logical units",
                  text: "break-inside: avoid kept status cards and appendix records from splitting awkwardly.",
                },
                {
                  title: "Long tables",
                  text: "Rows resisted page breaks while thead { display: table-header-group } repeated context on each page.",
                },
                {
                  title: "Semantic boundaries",
                  text: "break-before: page started owner, cloud, and appendix sections cleanly; the TOC used break-after: page.",
                },
                {
                  title: "Generated furniture",
                  text: "@page margin boxes carried an SSR-baked timestamp and counter(page), with internal space reserved for the fixed header and footer.",
                },
              ],
            },
            {
              type: "callout",
              accent: "teal",
              text: "Print CSS was not a cleanup pass. It was the document layout engine layered over the same semantic report.",
            },
          ],
        },
        {
          id: "the-async-system",
          heading: "A Report Was a Job, Not a Request",
          blocks: [
            {
              type: "paragraph",
              text: "Generation was asynchronous. A user configured report scope, frameworks, filters, and optional email or Slack delivery, then returned to the product while the job moved through Generating, Completed, or Failed. Backend-owned retries and a manual Retry action handled failures without turning the create flow into a blocking screen.",
            },
            {
              type: "diagram",
              kind: "compliance-pipeline",
            },
            {
              type: "paragraph",
              text: "The frontend owned the rendering architecture, SSR route, report components, variants, and print behavior. The backend team owned report data, token issuance, job orchestration, Go + chromedp execution, PDF storage, retry lifecycle, and external delivery. The end-to-end feature was a collaboration, even though the browser-rendering direction was my proposal.",
              emphasis: ["frontend owned the rendering architecture"],
            },
          ],
        },
        {
          id: "the-production-boundary",
          heading: "The Document Worked. Its Placement Did Not.",
          blocks: [
            {
              type: "paragraph",
              text: "The reports matched the intended designs in development and smaller workloads. In production, however, the chromedp/Chromium path substantially increased memory pressure in the existing report-generation pod. A large customer workload eventually crossed its memory ceiling, the pod restarted, and automated PDF generation was rolled back.",
              emphasis: ["The reports matched the intended designs"],
            },
            {
              type: "metrics",
              items: [
                { value: "~250MB", label: "Remembered CSV baseline" },
                { value: "~700–900MB", label: "Remembered PDF workload" },
                { value: "~1GB", label: "Remembered pod ceiling" },
              ],
            },
            {
              type: "diagram",
              kind: "memory-blowup",
            },
            {
              type: "paragraph",
              text: "Those memory figures are historical recollections, not current monitoring evidence. The exact incident mix was never isolated: one exceptionally large report, concurrent renders, or both may have contributed. Browser reuse reduced startup overhead, but reuse alone did not provide resource backpressure.",
              emphasis: [
                "one exceptionally large report, concurrent renders, or both",
              ],
            },
            {
              type: "callout",
              accent: "orange",
              text: "The lesson is not “Chromium can never generate PDFs.” It is that a browser renderer is a resource-intensive workload that needs an execution architecture with explicit capacity management.",
            },
          ],
        },
        {
          id: "what-survived",
          heading: "The Report Page Survived",
          blocks: [
            {
              type: "paragraph",
              text: "Automated server-side PDF generation was not re-enabled. The surviving production feature is the Next.js compliance-report page: five report variants, SSR data loading, shared sections, the TOC and anchors, A4-aware print styles, table pagination, headers, footers, and manual browser Print to PDF.",
            },
            {
              type: "paragraph",
              text: "That outcome matters because it separates two decisions that are easy to collapse. The document architecture solved the presentation and maintainability problem. The deployment model failed to safely contain the rendering workload.",
              emphasis: ["document architecture", "deployment model"],
            },
            {
              type: "callout",
              accent: "neutral",
              text: "It shipped, produced the right output, and exposed a production assumption that did not survive customer scale. The useful part stayed; the unsafe automation did not.",
            },
          ],
        },
        {
          id: "what-i-would-change",
          heading: "What I Would Change Today",
          blocks: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  num: "01",
                  title: "Scope the rendering credential",
                  text: "Use today's RBAC foundation to issue a very short-lived, least-privilege token limited to one report resource and the read operation required for rendering.",
                },
                {
                  num: "02",
                  title: "Create one document tree",
                  text: "Derive section order, anchors, TOC entries, numbering, and rendered content from the same typed structure instead of coordinating parallel systems by convention.",
                },
                {
                  num: "03",
                  title: "Bound the renderer",
                  text: "Move Chromium into dedicated workers with a queue, strict concurrency, timeouts, size limits, resource isolation, lifecycle monitoring, and capacity-aware autoscaling.",
                },
                {
                  num: "04",
                  title: "Benchmark Typst, do not assume it",
                  text: "Test design fidelity, complex tables, all five projections, render speed, memory, and preview requirements before treating a document-native renderer as the rewrite answer.",
                },
              ],
            },
            {
              type: "paragraph",
              text: "The async UX already made bounded queueing compatible with the product: users were expecting Generating, Completed, and Failed states rather than an immediate download. The missing work was operational backpressure, not a new interaction model.",
            },
            {
              type: "callout",
              accent: "blue",
              text: "Rendering architecture decides how a document is expressed. Execution architecture decides whether producing it is safe. This project taught me to design both explicitly.",
            },
          ],
        },
      ],
    },
  },
  {
    slug: "agent-access-mcp",
    title: "Agent Access for an Internal Fleet Console",
    category: "pro",
    role: "Backend Engineer: design and implementation",
    team: "Platform / Internal Tools",
    shipped: "2026",
    status: "SHIPPED",
    tech: ["Go", "Model Context Protocol", "OAuth 2.1", "OIDC", "Redis"],
    tilt: 0.5,
    thumbnail: {
      kind: "agent-auth",
      alt: "Interactive terminal authenticating an agent",
      accent: "terracotta",
    },
    caseStudy: {
      tagline:
        "The tools were the easy part. The hard part was letting an AI agent sign in as a person without building a second login system.",
      tags: ["GO", "MODEL CONTEXT PROTOCOL", "OAUTH 2.1", "OIDC", "REDIS"],
      hero: { accent: "orange" },
      glance: {
        problem:
          "Staff wanted to query an internal fleet console from AI agents. Web-based agents only connect to tool servers over OAuth, and the console was an OAuth client of the company SSO, not an OAuth server.",
        decision:
          "Put a thin OAuth authorization-server facade inside the existing API gateway. Its login step is the existing SSO flow, and the access token it issues is the existing staff token with a new type.",
        outcome:
          "One-click sign-in from a terminal agent and two web chat assistants. No new auth service, no new database tables, and the dashboard login flow is unchanged.",
      },
      sections: [
        {
          id: "agents-needed-door",
          heading: "Agents Needed a Door, Not a Password",
          blocks: [
            {
              type: "paragraph",
              text: "The company runs an internal fleet console: a dashboard over every customer deployment. It shows deployment health, agent heartbeats, license entitlements, usage against paid limits, and control-plane and data-plane service status. Staff sign in through the company SSO, and the Go API gateway behind the dashboard serves around a dozen read endpoints.",
              emphasis: ["fleet console"]
            },
            {
              type: "paragraph",
              text: "People kept asking the same questions of that data: which deployments have licenses expiring this month? Which tenants stopped reporting? Who is close to their database limit? Those questions suit an AI agent perfectly, as long as the agent can reach the data.",
              emphasis: ["which deployments have licenses expiring this month?", "Which tenants stopped reporting?"]
            },
            {
              type: "paragraph",
              text: "The Model Context Protocol (MCP) is the standard way to hand an agent a set of tools. The first version was simple: an MCP endpoint on the gateway, authenticated by a staff token the user pasted into their agent's config. It worked in a terminal agent. It fell apart everywhere else:",
              emphasis: ["Model Context Protocol (MCP)"]
            },
            {
              type: "list",
              items: [
                { title: "Web assistants don't take pasted tokens.", text: "Their \"add custom connector\" dialogs only speak OAuth. You paste a URL, the assistant discovers how to log in, and the user clicks through a browser consent flow." },
                { title: "Pasted tokens are copy-paste secrets.", text: "They end up in dotfiles, shell history and screenshots, and nothing refreshes them when they expire." },
                { title: "The gateway couldn't issue tokens to third parties.", text: "It was an OAuth client of the company SSO. MCP clients need an OAuth authorization server they can discover and register with." }
              ]
            },
            {
              type: "callout",
              accent: "orange",
              text: "The question was not “how do we add auth to an MCP server?” It was “where should the authorization server live, when we don't want to run one?”"
            }
          ]
        },
        {
          id: "constraints-picked-architecture",
          heading: "The Constraints Picked the Architecture",
          blocks: [
            {
              type: "paragraph",
              text: "The team settled the constraints before any code was written:"
            },
            {
              type: "list",
              ordered: true,
              items: [
                { text: "No separate auth server. Nobody wanted a new service to deploy, patch and keep highly available for an internal tool." },
                { text: "Reuse the existing SSO login. One identity, one allowlist of company domains, one place where staff accounts are provisioned." },
                { text: "Read-only, and limited to fleet and license data for the first release." },
                { text: "Re-authenticating after the working-day token expires is acceptable. No refresh-token machinery." },
                { text: "The gateway is already public. There's no new network exposure to justify." }
              ]
            },
            {
              type: "paragraph",
              text: "That left three realistic options:"
            },
            {
              type: "list",
              items: [
                { title: "Stand up a dedicated authorization server", text: "Violates constraint 1. A new stateful service, a new client database, and a second place to manage who counts as staff." },
                { title: "Point agents straight at the SSO provider", text: "The SSO provider issues tokens for its APIs, not for our tool server. It won't do dynamic registration for arbitrary agent platforms, or bind tokens to our resource. We'd still need something to turn \"SSO says this is alice@company\" into \"alice may call these tools\"." },
                { title: "A thin authorization-server facade inside the gateway ✅", text: "Four small endpoints. The login step delegates to the SSO flow the gateway already runs, and the token is the staff token the gateway already knows how to verify and revoke." }
              ]
            },
            {
              type: "paragraph",
              text: "The facade won because nearly all of it was already there. The gateway already had SSO login with PKCE and nonce checks, a domain allowlist, just-in-time staff provisioning, a signed staff token with role claims, and a per-user revocation cutoff in Redis. What it lacked was the protocol surface agents expect: discovery documents, client registration, an authorize endpoint, and a token endpoint.",
              emphasis: ["protocol surface"]
            }
          ]
        },
        {
          id: "architecture",
          heading: "Architecture",
          blocks: [
            {
              type: "diagram",
              kind: "mcp-auth-architecture"
            },
            {
              type: "paragraph",
              text: "Three boundaries mattered:"
            },
            {
              type: "list",
              items: [
                { title: "The MCP server and the OAuth facade are one package", text: "The dashboard package knows nothing about agents. It exposes one generic hook, and the agent package plugs into it. Keeping the dependency one-way also avoided an import cycle with the existing role-based access control (RBAC) package." },
                { title: "The tools reuse the dashboard's service layer", text: "An agent's list_clients and the dashboard's clients table run the same query with the same sort order. There's no second data path that could drift." },
                { title: "All new state is short-lived", text: "It lives in the Redis cache that already existed. No migrations and no new tables." }
              ]
            }
          ]
        },
        {
          id: "handshake-end-to-end",
          heading: "The Handshake, End to End",
          blocks: [
            {
              type: "paragraph",
              text: "This is the full discovery-to-first-tool-call flow. Every step is a published spec, which is why three different agent platforms worked without per-client code."
            },
            {
              type: "diagram",
              kind: "mcp-auth-handshake"
            },
            {
              type: "paragraph",
              text: "A few details that make it pleasant to use:"
            },
            {
              type: "list",
              items: [
                { title: "The SSO redirect URL didn't change.", text: "The agent flow rides through the dashboard's existing callback, so the identity-provider console needed no changes and no second OAuth app." },
                { title: "Re-authentication is mostly invisible.", text: "After 12 hours the agent gets a 401 and restarts the flow. The user's SSO session is usually still alive, so it's a quick browser bounce, not a password prompt." },
                { title: "Failures go back to the agent, not the dashboard.", text: "If sign-in fails after the SSO step (the user cancels, or the account isn't allowed), the browser returns to the agent's redirect with a standard OAuth error. Without that, the agent's login window would wait until it timed out." }
              ]
            }
          ]
        },
        {
          id: "reusing-the-login",
          heading: "Reusing the Login Without Forking It",
          blocks: [
            {
              type: "paragraph",
              text: "The riskiest part was touching a login flow that staff use every day. The rule I set: the dashboard login must not gain any agent-specific branches.",
              emphasis: ["the dashboard login must not gain any agent-specific branches."]
            },
            {
              type: "paragraph",
              text: "The existing SSO flow already stored a login attempt in Redis, keyed by the OAuth state, holding the PKCE verifier and nonce. I added one generic, opaque field to it, plus a small hook interface:"
            },
            {
              type: "paragraph",
              text: "The callback does exactly what it did before: validate the ID token, check the domain, provision the staff user. Then it asks one question: does this attempt carry a handoff payload?"
            },
            {
              type: "list",
              items: [
                { title: "No payload:", text: "mint the dashboard token and redirect to the dashboard, byte-for-byte the old behaviour." },
                { title: "Payload:", text: "give the verified email and the payload to whichever package registered the hook, and follow the redirect it returns." }
              ]
            },
            {
              type: "paragraph",
              text: "The agent package registers itself as the handoff at startup, and only when agent OAuth is configured. With it switched off, the hook is never set, and a handoff state can't complete, so the flow fails closed."
            }
          ]
        },
        {
          id: "registration-without-client-table",
          heading: "Registration Without a Client Table",
          blocks: [
            {
              type: "paragraph",
              text: "MCP clients expect Dynamic Client Registration: they POST their redirect URIs and get back a client_id. The standard approach stores every registered client, which means a table, cleanup jobs and an admin UI.",
              emphasis: ["Dynamic Client Registration"]
            },
            {
              type: "paragraph",
              text: "I noticed we didn't actually need per-client identity. There were three known agent platforms, and one of them has no field for a client ID at all; it only self-registers. So registration became stateless:"
            },
            {
              type: "list",
              items: [
                { title: "Every allowed client gets the same fixed client ID.", text: "Nothing is persisted." },
                { title: "The real gate is the redirect URI.", text: "Web platforms must match a configured allowlist exactly. Terminal agents use loopback redirects on a random port, which RFC 8252 explicitly allows." },
                { title: "Public client with PKCE.", text: "There are no client secrets to leak or rotate; PKCE S256 is mandatory." },
                { title: "Adding a platform is a config change:", text: "add its callback URL to the allowlist. When a third assistant was added, that was the entire integration." }
              ]
            }
          ]
        },
        {
          id: "one-token-format-two-audiences",
          heading: "One Token Format, Two Audiences",
          blocks: [
            {
              type: "paragraph",
              text: "The gateway already issued a signed staff token with the user's role, verified by middleware and revocable through a per-user cutoff timestamp. Rather than invent a second format, the agent token is a staff token with a different typ claim:"
            },
            {
              type: "list",
              items: [
                { title: "Strict audience separation.", text: "I split verification out of the dashboard middleware into a helper that takes the expected type. The dashboard explicitly rejects agent tokens, and the MCP endpoint accepts nothing else." },
                { title: "Revocation came for free.", text: "Signing out of the dashboard, or an admin changing a user's role, invalidates that user's agent tokens too. It's the same cutoff and the same check." },
                { title: "The role is read fresh at /token time,", text: "so a demoted user can't mint a token with their old role." },
                { title: "No refresh tokens.", text: "A 12-hour token plus a near-silent re-auth covers the use case, and it avoids storing and rotating long-lived refresh credentials." }
              ]
            }
          ]
        },
        {
          id: "the-mcp-server-itself",
          heading: "The MCP Server Itself",
          blocks: [
            {
              type: "paragraph",
              text: "With auth settled, the tool server was deliberately boring."
            },
            {
              type: "list",
              items: [
                { title: "Transport: stateless streamable HTTP with JSON responses.", text: "No server-side session and no SSE stream, just request in and response out. Any gateway replica can serve any call behind the load balancer." },
                { title: "The official Go SDK, not hand-rolled JSON-RPC.", text: "I moved to the official SDK so that protocol-version negotiation, capabilities and bearer-auth plumbing follow the spec as it evolves." },
                { title: "Nine read tools, one generic wrapper.", text: "Each tool is a typed Go function over an input struct. The input schema is generated from the struct with a few constraints layered on. Every tool shares one wrapper that checks RBAC read permission." },
                { title: "Tool annotations.", text: "Every tool is marked readOnly, idempotent, non-destructive and closed-world." },
                { title: "Server instructions for the model.", text: "A short paragraph sent at initialize tells the agent domain facts that tool descriptions can't." }
              ]
            }
          ]
        },
        {
          id: "shipping-it-reviewably",
          heading: "Shipping It Reviewably",
          blocks: [
            {
              type: "paragraph",
              text: "The finished change was about 3,000 lines, around 40% of it tests. Nobody reviews 3,000 lines well, so I split it into two stacked pull requests, each safe to merge on its own:"
            },
            {
              type: "list",
              ordered: true,
              items: [
                { title: "Auth:", text: "the login handoff hooks, token-type separation and the OAuth facade. Once merged, the full sign-in flow works and issues tokens, but no endpoint accepts them yet." },
                { title: "Server:", text: "the SDK, the tools and the MCP endpoint. Small and self-contained, and it's the only part that changes module dependencies." }
              ]
            },
            {
              type: "paragraph",
              text: "Checking out the second branch's tip gives exactly the reviewed tree, so splitting introduced no drift."
            }
          ]
        },
        {
          id: "trade-offs",
          heading: "Trade-offs I Made Deliberately",
          blocks: [
            {
              type: "paragraph",
              text: "These were conscious choices for an internal, read-only first release. Each one would be revisited before the scope grows."
            },
            {
              type: "list",
              items: [
                { title: "One shared client ID", text: "We can't revoke, rate-limit or audit a single agent platform separately. Logs show which user, not which agent." },
                { title: "No refresh tokens", text: "Users re-authenticate every 12 hours. Usually a silent SSO bounce." },
                { title: "Shared revocation with the dashboard", text: "Signing out of the dashboard also signs your agents out. It's the safer default." },
                { title: "The token carries the user's full role", text: "If write tools arrive, an admin's agent would inherit admin powers." },
                { title: "Auth facade lives in the gateway", text: "Auth changes ship with gateway releases, and the gateway owns more protocol surface. It avoids a whole new service." },
                { title: "Stateless transport", text: "No server push, progress notifications or long-running streams. Every tool is a fast read, so there was nothing to stream." }
              ]
            }
          ]
        },
        {
          id: "what-id-do-next",
          heading: "What I'd Do Next",
          blocks: [
            {
              type: "list",
              ordered: true,
              items: [
                { text: "Per-client identity when it earns its keep. Keep registration stateless, but derive a stable client ID from the redirect-URI host." },
                { text: "An agent-scoped role. Issue agent tokens with a capped read role, independent of the user's dashboard role, and gate future write tools on explicit scopes." },
                { text: "Output schemas, once the data is ready for them. Add explicit DTOs for tool results." },
                { text: "Upgrade the SDK and delete the shim when the workspace-wide JWT bump happens for its own reasons." },
                { text: "Observability for agents. Per-tool latency, error rates and caller breakdowns." }
              ]
            },
            {
              type: "callout",
              accent: "orange",
              text: "Authorization architecture decides who an agent is. The login architecture you already have usually decides how cheaply you can answer that. The best part of this project was the auth server I didn't have to build."
            }
          ]
        }
      ]
    }
  },
  {
    slug: "design-system",
    title: "AI-Optimized Design System",
    category: "pro",
    role: "Frontend Engineer",
    team: "Platform + Design",
    shipped: "2026",
    status: "SHIPPED",
    tech: ["React", "TypeScript", "Storybook", "Figma Tokens"],
    tilt: -1.2,
    thumbnail: {
      kind: "flip",
      accent: "blue",
      alt: "Design system: tokens, type scale, and components, flipping to the project spec",
      params: {
        front: {
          label: "DESIGN SYSTEM",
          sublabel: "tokens · components",
          swatches: [
            "#3B82F6",
            "#E08A5F",
            "#34D399",
            "#E5E5E5",
            "#9A9A9D",
            "#3A3A3F",
          ],
          type: {
            display: "Aa",
            sample: "The quick brown fox",
            scaleLabel: "DISPLAY · BODY · LABEL",
          },
          button: { label: "Ship →" },
          badge: "SHIPPED",
          showToggle: true,
          input: "search components…",
          showRadii: true,
        },
        back: {
          heading: "SPEC",
          rows: [
            { k: "STACK", v: "Next · Tailwind · TS · Figma" },
            { k: "IMPACT", v: "−50% dup logic", accent: true },
            { k: "DELIVERY", v: "2–3 wk → <1 wk" },
            { k: "ROLE", v: "Frontend Engineer" },
            { k: "YEAR", v: "2024" },
          ],
        },
      },
    },
    note: "Flip thumbnail: dark token artboard front, spec sheet back on hover.",
    caseStudy: {
      tagline:
        "We didn't set out to build a design system. We were trying to stop an AI from generating the wrong shade of blue.",
      tags: ["AI Agents", "Figma Tokens", "Tailwind", "Storybook"],
      hero: { accent: "teal" },
      glance: {
        problem:
          "An agent reading Figma variables through MCP kept resolving our brand blue to Tailwind's stock blue-500, and the .md file that fixed it only worked when someone remembered to load it.",
        decision:
          "Fix the source instead of the prompt: primitives, a semantic layer and explicit Figma-to-Tailwind maps on both sides, while staying on Tailwind rather than building a bespoke token runtime.",
        outcome:
          "Generated UI resolves to production tokens by default, and component delivery moved from two-to-three weeks to under one (rough estimate).",
      },
      sections: [
        {
          id: "the-wrong-blue",
          heading: "Confidently Wrong",
          blocks: [
            {
              type: "paragraph",
              text: "It started with a button. We ran a Figma design through our MCP setup, asked the agent to implement it, and got back clean, confident code. The button was blue. Just not the right blue.",
            },
            {
              type: "paragraph",
              text: "Our brand blue lives at av-blue-500, a custom token in our Tailwind config. In Figma, it was simply labeled blue. When the LLM saw that coming through the MCP context, it mapped it to Tailwind's stock blue-500. Same name, different hex. The output looked plausible enough to slip past a quick review.",
              emphasis: ["av-blue-500", "blue", "blue-500"],
            },
            {
              type: "diagram",
              kind: "token-mismatch",
            },
            {
              type: "paragraph",
              text: "And it wasn't just blue. Any Figma variable name that overlapped with Tailwind's built-in vocabulary was a potential mismatch. We'd catch it in review, ask for corrections, re-run. The frustrating part wasn't that the AI got it wrong. It had no way to know it was wrong.",
            },
          ],
        },
        {
          id: "the-bandaid",
          heading: "The Fix That Wasn't",
          blocks: [
            {
              type: "paragraph",
              text: "The fastest thing we could do was write a .md file. Token naming convention, Figma-to-Tailwind translation, a line telling the agent 'when Figma says blue, use av-blue-500.' Dropped it into agent context for every UI task. It worked.",
            },
            {
              type: "callout",
              accent: "orange",
              text: "Until someone forgot to include it. Until context filled up and it got truncated. Until a new session started with a clean slate. A doc that has to be manually loaded every time is not a system. It's a reminder that the system is broken.",
            },
          ],
        },
        {
          id: "fixing-the-source",
          heading: "Both Sides Were Ready",
          blocks: [
            {
              type: "paragraph",
              text: "The real problem was structural. Figma had variables (just blue, green, brand-primary) declared with no architecture. No primitive layer, no semantic mappings, no consistent naming convention to anchor anything to.",
            },
            {
              type: "paragraph",
              text: "When we brought this to the design and product team, they weren't surprised. They'd wanted to fix Figma's token structure for a while too: the old setup had variables but no reusable component mappings, and designers were working around it constantly. The AI problem gave everyone a concrete reason to finally do it.",
              emphasis: [
                "The AI problem gave everyone a concrete reason to finally do it.",
              ],
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  num: "01",
                  title: "Primitives",
                  text: "Raw values: every color in the palette named by scale. av-blue-50 through av-blue-950, matching the frontend token names exactly.",
                },
                {
                  num: "02",
                  title: "Semantic layer",
                  text: "Intent-based tokens: action-primary, surface-default, text-muted. What designers reference in components.",
                },
                {
                  num: "03",
                  title: "Maps",
                  text: "Explicit bindings from Figma semantic tokens to frontend Tailwind tokens. What the LLM actually resolves when it reads a design.",
                },
              ],
            },
          ],
        },
        {
          id: "the-tradeoff",
          heading: "The Call We Almost Got Wrong",
          blocks: [
            {
              type: "paragraph",
              text: "Once tokens were cleaner on both sides, there was an obvious next question: should the frontend match it completely? Build a full custom design system (primitives, semantic layer, component styles) using CSS custom properties and typed objects instead of Tailwind utilities?",
            },
            {
              type: "paragraph",
              text: "We looked at it seriously. It's the clean-room ideal. But Tailwind already provides a semantic utility layer, we'd been on it since day one, and migrating the entire app would cost weeks for gains that were mostly theoretical. The av- prefix was already working. We kept it.",
              emphasis: ["av-"],
            },
            {
              type: "callout",
              accent: "neutral",
              text: "The right tradeoff isn't always the architecturally pure one. Sometimes it's the one that closes the actual gap without blowing up what's already working.",
            },
          ],
        },
        {
          id: "teaching-the-llm",
          heading: "Teaching the Machine",
          blocks: [
            {
              type: "paragraph",
              text: "With tokens aligned, we wrote the real version of that earlier .md file: docs/design-system.md. Token translation tables, component APIs, exact prop shapes, common pitfalls. Everything an LLM needs to generate correct UI without guessing.",
              emphasis: ["docs/design-system.md"],
            },
            {
              type: "paragraph",
              text: "One detail that matters: this doc isn't loaded into every agent context. AGENTS.md references it conditionally, so the agent pulls it in only when the task involves UI. For everything else, the doc stays out of context entirely. Rough estimate, we're spending 30-40% less tokens on corrections and re-runs compared to before.",
            },
          ],
        },
        {
          id: "component-rollout",
          heading: "Component by Component",
          blocks: [
            {
              type: "paragraph",
              text: "Fixing tokens solved the color problem. But there's a second failure mode: an LLM reaching for a custom one-off implementation when a shared component already exists. We started documenting the component library, most-used first.",
            },
            {
              type: "list",
              ordered: false,
              items: [
                {
                  title: "AVButton",
                  text: "Props, variants, loading states, accessibility requirements.",
                },
                {
                  title: "Icons16 / Icons24",
                  text: "Import paths, stroke-vs-fill distinction, sizing conventions.",
                },
                {
                  title: "AVShimmer",
                  text: "When to use it, the parent-dimensions gotcha.",
                },
                {
                  title: "AVTooltip",
                  text: "Hover vs click mode, portal flag for overflow parents.",
                },
                {
                  title: "AVTablePaginated",
                  text: "Full table API including collapsible rows and progressive loading.",
                },
              ],
            },
            {
              type: "paragraph",
              text: "For the core ones (buttons, icons, shimmer, tooltip, metric cards) Storybook previews went up too. Locally hosted, so design can verify a component without running the full app.",
            },
            {
              type: "paragraph",
              text: "Still in progress. Every component that gets documented is one less thing the LLM has to invent.",
            },
          ],
        },
        {
          id: "impact",
          heading: "Where It Stands",
          blocks: [
            {
              type: "metrics",
              items: [
                { value: "<1 wk", label: "UI delivery (was 2–3 wk)" },
                { value: "~35%", label: "Less LLM context on corrections" },
                { value: "10+", label: "Components documented" },
              ],
            },
            {
              type: "paragraph",
              text: "There are still edge cases. An agent will occasionally reach for a raw Tailwind class when an av- token is the right call. But the floor is higher now, and the drift is much smaller.",
              emphasis: ["the floor is higher"],
            },
            {
              type: "paragraph",
              text: "The bigger shift is that design and engineering are finally working from the same source of truth. That wasn't the original goal. It was a side effect of trying to fix an AI hallucination problem.",
              emphasis: [
                "side effect of trying to fix an AI hallucination problem.",
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "dead-code-cleanup",
    title: "Deleting 42,000 Lines",
    category: "pro",
    role: "Frontend Engineer",
    team: "Product Engineering",
    shipped: "Jun–Sep 2026",
    status: "SHIPPED",
    tech: ["Next.js", "TypeScript", "knip", "Static Analysis"],
    thumbnail: {
      kind: "dead-code",
      accent: "emerald",
      poster: "/posters/dead-code-cleanup.svg",
      alt: "A retired route and its private modules fade away while the live branch stays connected",
    },
    caseStudy: {
      tagline:
        "knip found 57% of the files I eventually deleted. The other 43% lived behind retired routes that still looked alive to the module graph.",
      tags: ["Next.js Pages Router", "knip", "Route Reachability", "Developer Experience"],
      hero: { accent: "green" },
      glance: {
        problem:
          "Old product routes kept entire component trees alive after their replacements shipped. A clean unused-file report could still leave a retired feature in the build.",
        decision:
          "Combine knip with route reachability from known live entry points, then verify deletion candidates against real consumers and product context.",
        outcome:
          "422 files removed, 31 fewer page files, and measured local improvements of about 13% in build time and 17% in cold type-check time.",
      },
      sections: [
        {
          id: "the-other-43-percent",
          heading: "The Other 43%",
          blocks: [
            {
              type: "paragraph",
              text: "A production dashboard had accumulated several generations of the same product. Major screens had live replacements. Other pages had become tabs elsewhere. The old routes stayed in pages/, along with their components, hooks, services, and types. Internal names and paths in this account are generalized.",
            },
            {
              type: "paragraph",
              text: "The cleanup began with knip and grew into a route audit. Claude helped with the analysis and implementation; my work was to define what counted as live, challenge the deletion list, and keep uncertain product behavior out of scope.",
            },
            {
              type: "metrics",
              items: [
                { value: "240", label: "Deleted files found by knip" },
                { value: "182", label: "Additional files from route analysis" },
                { value: "422", label: "Files deleted in total" },
                { value: "31", label: "Page files retired" },
              ],
            },
            {
              type: "paragraph",
              text: "Those counts came from running the final knip configuration against the pre-cleanup commit and intersecting its findings with the final deletions. All 240 flagged files were removed. The remaining 182 were 31 page files and 151 modules or assets used only by those pages.",
              emphasis: ["31 page files and 151 modules or assets"],
            },
            {
              type: "callout",
              accent: "green",
              text: "A retired page can be the root of a perfectly valid module graph. Nothing below it looks unused until the root itself is questioned.",
            },
          ],
        },
        {
          id: "give-the-tool-a-boundary",
          heading: "Give the Tool a Boundary",
          blocks: [
            {
              type: "paragraph",
              text: "The first pass used knip to find unreferenced files and unused packages. In this Pages Router setup, every page was an entry point. That made knip useful for disconnected modules, but unable to decide whether a route still belonged in the product.",
            },
            {
              type: "list",
              items: [
                {
                  title: "Protect implicit dependencies",
                  text: "Keep @svgr/webpack, which the webpack configuration uses to load SVGs. A package can be required by the build without appearing in an ordinary source import.",
                },
                {
                  title: "Keep tests without a runner",
                  text: "The repo had test files but no configured test runner. Excluding them from deletion preserved behavioral documentation that otherwise appeared unreachable.",
                },
                {
                  title: "Separate findings from permission to delete",
                  text: "Restrict automatic fixes to files and dependencies. Export and type removal stayed outside that pass because a public module surface needs its own review.",
                },
              ],
            },
            {
              type: "paragraph",
              text: "The branch also aged between June and late August. After rebasing, a messaging dependency briefly looked necessary because its usage had been checked on the main branch. Its only consumer was already deleted in the cleanup. From then on, dependency checks had to describe the tree that would actually ship.",
            },
          ],
        },
        {
          id: "follow-the-live-routes",
          heading: "Follow the Live Routes",
          blocks: [
            {
              type: "paragraph",
              text: "“Not in the sidebar” was too weak a deletion rule. Detail pages, OAuth callbacks, bookmarked URLs, and permission-gated screens can all be live without a navigation item. I narrowed the target to older routes with shipped replacements, then traced navigation from known live entry points.",
            },
            {
              type: "demo",
              id: "dead-code-reachability",
              caption:
                "Illustrative graph, not production topology. Step through the difference between module reachability and product-route reachability.",
            },
            {
              type: "paragraph",
              text: "The analysis started with sidebar routes, known external entry points, callbacks, and framework pages. It walked their imports, inspected navigation in those modules, and added newly reached routes. Repeating until the set stopped growing avoided a subtle trap: two abandoned pages can link to each other without either being reachable from the live product.",
              emphasis: ["two abandoned pages can link to each other"],
            },
            {
              type: "callout",
              accent: "teal",
              text: "The result was a review list, not proof that a URL had no users. External links and server-driven configuration still needed explicit consideration.",
            },
          ],
        },
        {
          id: "teach-the-analysis-to-doubt",
          heading: "Teach the Analysis to Doubt",
          blocks: [
            {
              type: "paragraph",
              text: "Manual checks repeatedly exposed assumptions in the analyzer. A route-constant table made every page look live. An unresolved template prefix made an active detail page look dead. Each correction tightened what qualified as evidence.",
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  num: "01",
                  title: "Definitions are not navigation",
                  text: "A ROUTES map and sidebar constants could resolve a destination, but their declarations could not count as visits to it. Actual router.push, router.replace, href, pathname, and redirect destinations mattered. Commented-out calls did not.",
                },
                {
                  num: "02",
                  title: "Resolve only the unknown segments",
                  text: "For a path such as /preferences/${tab.slug}, keep /preferences/ anchored and wildcard the interpolation. Replacing the whole template with a wildcard made unrelated routes look reachable. Dynamic route prefixes also needed mapping back to their constant keys.",
                },
                {
                  num: "03",
                  title: "Check whether an import is consumed",
                  text: "Two live pages imported a LegacyHeader component but never rendered it. Those stale bindings did not justify keeping the component. Side-effect imports remained a separate case, and root-absolute asset imports needed to be resolved too.",
                },
              ],
            },
          ],
        },
        {
          id: "the-code-that-stayed",
          heading: "The Code That Stayed",
          blocks: [
            {
              type: "paragraph",
              text: "Deleting a legacy management directory produced eight TypeScript errors. Its page was retired, but three files containing constants, API calls, and types still supported an active resource-creation flow. Restoring those shared files fixed the boundary: remove the retired screen, retain the services another feature owns a dependency on.",
            },
            {
              type: "list",
              items: [
                {
                  title: "A preferences page with a real permission check",
                  text: "It resembled a redirect stub, but rendered a 404 according to tenant configuration and permissions. Moving that behavior into a static redirect would have bypassed the page's gate, so it stayed.",
                },
                {
                  title: "Enterprise login behind a tenant flag",
                  text: "The frontend could show how a server-driven flag controlled the entry point. It could not establish whether any tenant still enabled it. Removal stopped pending a backend configuration check; context shared with an active integration stayed too.",
                },
                {
                  title: "Recent and unresolved routes",
                  text: "New product areas, internal reference pages, OAuth callbacks, and routes whose usage could not be confirmed stayed in place. Absence of evidence was not enough to expand the delete list.",
                },
              ],
            },
          ],
        },
        {
          id: "old-does-not-mean-unused",
          heading: "Old Does Not Mean Unused",
          blocks: [
            {
              type: "paragraph",
              text: "One tempting shortcut was to use lint violations as a signal of age. Single-quote rules had been introduced long before, and staged-file linting only updated files people touched. Double quotes could reveal code left behind by the product.",
            },
            {
              type: "metrics",
              items: [
                { value: "416", label: "Quote-rule violations" },
                { value: "54", label: "Files flagged by that heuristic" },
                { value: "38", label: "Flagged files that were still live" },
              ],
            },
            {
              type: "paragraph",
              text: "Checking those files against reachability showed that the signal mostly identified stable code, including onboarding, notifications, and an OAuth callback. I rejected it as a deletion rule and left formatting for a separate change.",
            },
          ],
        },
        {
          id: "close-the-loose-ends",
          heading: "Close the Loose Ends",
          blocks: [
            {
              type: "paragraph",
              text: "The deletions exposed smaller cleanup opportunities. Five obsolete dependencies went away. Two packages imported directly by live code were declared at their already-resolved versions instead of depending on transitive hoisting.",
            },
            {
              type: "paragraph",
              text: "Three pure redirect pages moved into next.config.js. Their old URLs still had destinations through permanent redirects. That protection applied to those three paths; removing a page did not automatically preserve every retired URL.",
            },
            {
              type: "paragraph",
              text: "Once the legacy pages were gone, one old button primitive had no consumers and another had only one. Migrating that final page-header action allowed both primitives to be deleted, leaving the current button component with 233 consumers. The component documentation also needed updating so future work would not recreate the retired API.",
            },
          ],
        },
        {
          id: "measure-the-right-win",
          heading: "Measure the Right Win",
          blocks: [
            {
              type: "metrics",
              items: [
                { value: "83 → 72s", label: "Mean clean build · about 13% faster" },
                { value: "20.5 → 16.9s", label: "Cold type-check · about 17% faster" },
                { value: "108 → 77", label: "Routes in build output" },
                { value: "−12%", label: "Tracked TypeScript line count" },
              ],
            },
            {
              type: "paragraph",
              text: "The comparison used two worktrees, immediately before and after the merged cleanup, with the same node_modules directory symlinked into both. Two sequential clean builds per tree, with .next removed between runs, measured 88s / 78s before and 72s / 72s after. These are local measurements from a small sample, not a CI performance guarantee.",
            },
            {
              type: "paragraph",
              text: "Tracked .ts/.tsx lines fell from 347,601 to 305,964, including comments and blank lines. The final squash diff changed 438 files with 2,263 insertions and 42,721 deletions. That diff includes lockfiles and edits to surviving files; 422 is the number of files deleted outright.",
            },
            {
              type: "callout",
              accent: "neutral",
              text: "Shared First Load JS moved from 1.57 MB to 1.53 MB, about 2.5%. Route-level code splitting already kept much of the retired code out of unrelated page loads. The strongest measured wins were in builds, type checks, and the amount of source left to maintain.",
            },
          ],
        },
        {
          id: "the-finish-line",
          heading: "The Finish Line",
          blocks: [
            {
              type: "paragraph",
              text: "Verification combined whole-repo type checking, a production build, another knip pass, changed-file formatting and lint checks, and manual reference checks for deletions. The final configured knip run reported zero unused files and zero unused dependencies. Other finding categories still had outstanding items.",
            },
            {
              type: "paragraph",
              text: "The handoff recorded what remained: the migrated button still needed visual QA in its error and success states; enterprise login needed tenant-usage confirmation; one directly imported dependency was still undeclared; and export, enum, and lint findings belonged in separate changes.",
            },
            {
              type: "paragraph",
              text: "The lasting lesson was about choosing the right roots. A module graph answers what a page imports. It does not answer whether the product still needs that page. Making that distinction let me remove a large amount of code while being explicit about the behavior that still needed protection.",
              emphasis: ["choosing the right roots"],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "view-transitions",
    title: "View Transitions: A Field Guide",
    category: "creative",
    role: "Design + Dev",
    team: "Solo",
    shipped: "2026",
    status: "IN PROGRESS",
    tech: ["View Transitions", "CSS", "React", "Web APIs"],
    tilt: -0.8,
    thumbnail: {
      kind: "vt-cycle",
      accent: "cyan",
      alt: "View Transitions lab: cross-fade, clip reveal, and slide variants cycling on hover",
      params: { height: 240 },
    },
    note: "Field guide to the VT API, with an interactive lab of five transition variants.",
    caseStudy: {
      tagline:
        "You're already inside a View Transition: every navigation on this site is one. Here's the API behind it, the variants, and the traps, with a live lab to poke at.",
      tags: ["View Transitions", "CSS", "React", "Web APIs"],
      hero: { accent: "blue" },
      glance: {
        problem:
          "The View Transitions API demos well and breaks in ways the spec summary does not warn you about.",
        decision:
          "Write it as a field guide: five variants, the traps beside each one, and a live lab pairing a contained preview with the real API code.",
        outcome:
          "In progress. Every navigation on this site already runs on the API the guide describes.",
      },
      sections: [
        {
          id: "already-in-one",
          heading: "You're Already In One",
          blocks: [
            {
              type: "paragraph",
              text: "Every time you move between sections of this site, or open a case study, the browser isn't just swapping pages. It's running a View Transition. The slide, the circle reveal, the card that morphs into this page: all the same API.",
            },
            {
              type: "callout",
              accent: "blue",
              text: "This is a field guide, not a war story: what I learned wiring up this site, distilled into the variants and gotchas, with a live lab. The previews below are simulated (plain CSS/JS) so they stay contained; the real API code sits beside each one.",
            },
          ],
        },
        {
          id: "the-lab",
          heading: "The Lab",
          blocks: [
            {
              type: "paragraph",
              text: "Pick a variant, hit Run, and watch it play. Each tab pairs a simulated preview with the real View Transitions code that produces it.",
            },
            { type: "vtlab" },
          ],
        },
      ],
    },
  },
  {
    slug: "liquid-distortion",
    title: "Liquid Distortion",
    category: "creative",
    role: "Creative Dev",
    team: "Solo",
    shipped: "2024",
    status: "IN PROGRESS",
    tech: ["Three.js", "GLSL", "React"],
    tilt: 0.5,
    thumbnail: {
      kind: "liquid-distortion",
      alt: "Liquid distortion playground with a warped cyan, teal, and violet momentum field",
      poster: "/posters/liquid-distortion.svg",
      params: { height: 228 },
    },
    note: "Shader distortion WIP. The playground preview mounts on hover.",
    caseStudy: {
      tagline:
        "A liquid effect that does not simulate water so much as it borrows the one thing water makes visible: momentum.",
      tags: ["Three.js", "GLSL", "Shader Pass", "WebGL"],
      hero: { accent: "teal" },
      glance: {
        problem:
          "A pointer-driven image warp that reads as liquid rather than as a wobble following the cursor.",
        decision:
          "Drive the distortion from pointer momentum instead of pointer position: splat velocity into a field and let it settle.",
        outcome:
          "In progress. The shader pipeline runs; the write-up and the playground build are unfinished.",
      },
      sections: [
        {
          id: "the-brief",
          heading: "The Brief",
          blocks: [
            {
              type: "paragraph",
              text: "I wanted a cursor effect that felt wet without turning into a full fluid solver. Something that could sit behind type, bend the image, and make fast movement feel different from slow movement.",
            },
            {
              type: "paragraph",
              text: "The first versions were too literal: circles following the cursor, displacement tied directly to pointer position, a ripple that looked the same no matter how you moved. It reacted, but it had no memory.",
              emphasis: ["no memory"],
            },
            {
              type: "callout",
              accent: "blue",
              text: "The effect started working when I stopped asking where the cursor is and started asking how hard it moved this frame.",
            },
          ],
        },
        {
          id: "momentum-not-position",
          heading: "Momentum, Not Position",
          blocks: [
            {
              type: "paragraph",
              text: "The simulation field stores velocity in a texture. Every frame, the pointer's displacement from its last position becomes the force injected into that field. A quick flick writes a stronger vector; a slow drag writes a softer one.",
              emphasis: ["velocity in a texture"],
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  num: "01",
                  title: "Measure movement",
                  text: "Mouse velocity is just current UV minus last UV, scaled and clamped so fast swipes stay expressive without blowing up the field.",
                },
                {
                  num: "02",
                  title: "Splat into the field",
                  text: "A radial falloff injects that vector around the cursor. Aspect correction keeps the ripple circular inside any frame.",
                },
                {
                  num: "03",
                  title: "Let it settle",
                  text: "Dissipation and a small diffusion step make the vectors smear and fade instead of snapping back to zero.",
                },
              ],
            },
          ],
        },
        {
          id: "shader-pipeline",
          heading: "The Shader Pipeline",
          blocks: [
            {
              type: "paragraph",
              text: "There are two passes. The simulation pass evolves the velocity field in a pair of ping-pong render targets. The display pass samples that field and uses it to offset a procedural canvas texture.",
            },
            {
              type: "paragraph",
              text: "The content being distorted is intentionally simple: a gradient, a few color blooms, a dot grid, and large type. The dot grid makes small refractions legible, while the color blooms give the chromatic split something to bite into.",
              emphasis: ["dot grid", "chromatic split"],
            },
            {
              type: "callout",
              accent: "teal",
              text: "The field is not the image. The field is a map of motion. The image only becomes liquid when the display shader reads that map and bends the pixels through it.",
            },
          ],
        },
        {
          id: "playground",
          heading: "The Playground",
          blocks: [
            {
              type: "paragraph",
              text: "Swipe through the canvas, then change the controls. Trail controls how long the velocity field survives, distortion controls how far the texture bends, and ripple size controls how wide each pointer splat is.",
            },
            {
              type: "demo",
              id: "liquid-distortion",
              caption:
                "Move fast, move slow, then pull the controls apart. The force comes from cursor speed, not cursor position.",
            },
          ],
        },
        {
          id: "where-it-landed",
          heading: "Where It Landed",
          blocks: [
            {
              type: "metrics",
              items: [
                { value: "2", label: "Shader passes" },
                { value: "0.5x", label: "Simulation resolution" },
                { value: "3", label: "Live controls" },
              ],
            },
            {
              type: "paragraph",
              text: "The final version is deliberately not a physically complete fluid sim. It is a smaller illusion: advect a velocity texture, let it decay, and use that texture as a lens. That made it cheap enough for an article embed while still feeling responsive.",
              emphasis: ["a smaller illusion"],
            },
            {
              type: "callout",
              accent: "neutral",
              text: "The lesson was that believable interaction often comes from preserving the right state. Here, one frame of cursor history was the difference between a hover effect and something that felt like liquid.",
            },
          ],
        },
      ],
    },
  },
  {
    slug: "this-site",
    title: "This Site",
    category: "creative",
    role: "Design + Dev",
    team: "Solo",
    shipped: "2026",
    status: "IN PROGRESS",
    tech: ["Next.js", "Tailwind", "GSAP", "View Transitions"],
    tilt: 1.3,
    thumbnail: {
      kind: "replay",
      accent: "cyan",
      alt: "Sliding active-bar nav: a cursor moves between items and the accent bar glides on hover",
      params: { height: 240 },
    },
    note: "This portfolio, with a live sliding-bar preview on hover and the full View Transitions write-up inside.",
    caseStudy: {
      tagline:
        "I wanted a two-pixel bar to glide between nav items. It took five rewrites and a lesson in how browsers actually paint a page.",
      tags: ["View Transitions", "GSAP", "Next.js", "Tailwind"],
      hero: { accent: "teal" },
      glance: {
        problem:
          "A sliding indicator bar that worked on hover died on navigation, and the workarounds kept getting more elaborate.",
        decision:
          "Stop hand-rolling the movement: name the element, place it once in the DOM, and let the native View Transition own it.",
        outcome:
          "One shared 480ms transition, and the snapshot workarounds and timer chasing were deleted.",
      },
      sections: [
        {
          id: "the-bar",
          heading: "A Bar That Should Just Slide",
          blocks: [
            {
              type: "paragraph",
              text: "The section nav on this site has a sliding highlight on hover, and the page itself slides between sections using the View Transitions API. So when you move to a new section, the little accent bar marking the active item should glide from the old item to the new one, in the same motion as the page. A two-pixel sliver of color. Felt like a five-minute job.",
            },
            {
              type: "paragraph",
              text: "It was not a five-minute job. It was five rewrites, two wrong mental models, and one moment of realizing I'd been fighting the browser the whole time.",
              emphasis: ["five rewrites"],
            },
          ],
        },
        {
          id: "hover-vs-nav",
          heading: "Works on Hover, Dead on Navigation",
          blocks: [
            {
              type: "paragraph",
              text: "The first version was the obvious one: a CSS transition on transform, and a bit of JS to move the bar to the active item. On hover it slid beautifully. On an actual section change, it teleported. No slide, just instantly there.",
            },
            {
              type: "callout",
              accent: "orange",
              text: "The hover case and the navigation case looked identical in the code. They are not the same problem. Hovering happens on a live, painted page. Navigating happens inside a View Transition, and that changes everything about what the browser is willing to draw.",
            },
          ],
        },
        {
          id: "snapshot-trap",
          heading: "The Snapshot Trap",
          blocks: [
            {
              type: "paragraph",
              text: "Here's what a View Transition actually does. When you call startViewTransition, the browser freezes the current page into an image, swaps the DOM to the new page, freezes that into a second image, and animates between the two pictures. For the length of that animation, the real elements aren't what you're looking at. Their snapshots are.",
              emphasis: ["startViewTransition", "snapshots"],
            },
            {
              type: "callout",
              accent: "blue",
              text: "A CSS transition running during a View Transition is a tree falling in an empty forest. The element does move, but the frame it moves on is never the frame on screen. You're animating a thing the browser has already replaced with a photo of itself.",
            },
          ],
        },
        {
          id: "chasing-timers",
          heading: "Chasing It With Timers",
          blocks: [
            {
              type: "paragraph",
              text: "So I tried to outwait it. Subscribe to a 'transition finished' event, then move the bar once the DOM was live again. It still jumped. I added the position-tracking, restored the CSS transition by hand, sequenced the frames, and it still jumped.",
            },
            {
              type: "paragraph",
              text: "The deeper problem was structural, and I'd been ignoring it. The sidebar isn't persistent. Each section is its own page rendering its own shell, so the entire nav unmounts and remounts on every navigation. There was no surviving bar to animate from. The new one mounted already sitting at its destination.",
              emphasis: ["no surviving bar to animate from"],
            },
          ],
        },
        {
          id: "stop-fighting",
          heading: "Stop Fighting the Platform",
          blocks: [
            {
              type: "paragraph",
              text: "The fix was to stop animating the bar myself and let the View Transition do it. The same machinery that slides the page can slide the bar. I just had to tell it the bar was worth tracking.",
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  num: "01",
                  title: "Name it",
                  text: "Give the bar a view-transition-name, so the browser treats it as its own element to pair across the old and new page. Scoped to the slide only, so it doesn't detach during the card → case-study morph where the whole sidebar moves as one piece.",
                },
                {
                  num: "02",
                  title: "Place it in the DOM",
                  text: "Render the bar inside the active list item instead of positioning it with JS. Now its location is correct in both snapshots automatically: the old page captures it on the old item, the new page on the new one. Zero measurement.",
                },
                {
                  num: "03",
                  title: "Delete the rest",
                  text: "The timers, the module-level position cache, the completion subscription, the manual transform math: all of it came out. The browser interpolates between the two captured positions for free.",
                },
              ],
            },
            {
              type: "diagram",
              kind: "vt-approaches",
            },
            {
              type: "demo",
              id: "sliding-bar",
              caption:
                "Click an item and the bar slides to it. Open 'How it works' for the markup + CSS.",
            },
            {
              type: "callout",
              accent: "teal",
              text: "DOM placement beat JS timing. The position I'd been computing by hand every navigation was already encoded in one fact: which list item the bar lived inside.",
            },
          ],
        },
        {
          id: "where-it-landed",
          heading: "Where It Landed",
          blocks: [
            {
              type: "paragraph",
              text: "Now the page slides and the accent bar glides to the new active item in the same gesture: same easing, same 480ms, one continuous motion. The only way to confirm it was the way that counts: watching it in a real browser, after the console logs showed the snapshot quietly doing the work I'd been trying to do by hand.",
              emphasis: ["480ms"],
            },
            {
              type: "metrics",
              items: [
                { value: "5", label: "Rewrites to get it right" },
                { value: "0", label: "JS positioning, final version" },
                { value: "480ms", label: "Shared with the page slide" },
              ],
            },
            {
              type: "callout",
              accent: "neutral",
              text: "The lesson wasn't really about View Transitions. It was about noticing when the platform already does the thing you're hand-rolling, and having the discipline to get out of its way.",
            },
          ],
        },
      ],
    },
  },
  {
    slug: "photography-pipeline",
    title:
      "Engineering a Photography Portfolio Without Sacrificing the Photographs",
    category: "creative",
    role: "Frontend Engineer & Photographer",
    team: "Independent",
    shipped: "2026",
    status: "SHIPPED",
    tech: ["Next.js", "TypeScript", "Sharp", "Three.js"],
    tilt: 0.8,
    thumbnail: {
      kind: "image",
      poster: "/photos/generated/img-20181015-195513-01-358f1451/grid.webp",
      alt: "Low sunlight shines through a stone arch toward a garden.",
      params: { objectPosition: "center 52%" },
    },
    caseStudy: {
      tagline:
        "I wanted the photographs to keep their detail, privacy, and 360-degree behavior without making every visitor download the archive.",
      tags: ["Image Pipeline", "Next.js", "Sharp", "Three.js"],
      hero: {
        image: "/photos/generated/20251219-000319-03a8c2a2/grid.webp",
        accent: "orange",
      },
      glance: {
        problem:
          "I had twenty photographs ready to publish, but the folder mixed RAW files, photospheres, and private EXIF that I could not simply move into the public site.",
        decision:
          "I built one deterministic, read-only pipeline with separate raster, RAW, and photosphere branches, then exposed only role-specific files through a typed manifest.",
        outcome:
          "I turned 172.5 MB of sources into 28.9 MB of generated assets while keeping the gallery view to 201 KB of image transfer.",
      },
      sections: [
        {
          id: "context",
          heading: "Photography Is Part of the Product",
          blocks: [
            {
              type: "paragraph",
              text: "I built this photography page inside my frontend-engineering portfolio, so I treated image delivery as part of the work rather than a final export step. The photographs still had to feel visually convincing, but the page also had to behave like a fast, accessible application.",
              emphasis: ["image delivery as part of the work"],
            },
            {
              type: "paragraph",
              text: "I had already designed the contact-sheet layout, darkroom interactions, keyboard lightbox, responsive columns, and reduced-motion behavior. I deliberately kept this phase narrower: replace the placeholder frames with a safe, reproducible asset system without redesigning the page around the pipeline.",
            },
          ],
        },
        {
          id: "problem",
          heading: "One Folder, Several Different Problems",
          blocks: [
            {
              type: "list",
              items: [
                {
                  title: "Large and inconsistent sources",
                  text: "My selected set totalled 172.5 MB and mixed portrait, landscape, wide, alpha-channel PNG, JPEG, and DNG inputs.",
                },
                {
                  title: "Private metadata",
                  text: "I found GPS markers in seven files. I wanted to keep useful camera and lens details, but coordinates, serials, source paths, filenames, and editing identities could not enter the public bundle.",
                },
                {
                  title: "Different viewing contexts",
                  text: "I did not want a dense masonry grid, a small filmstrip, a full-screen viewer, and an 8K photosphere to request the same file when each context needed a different level of detail.",
                },
                {
                  title: "RAW and panorama branches",
                  text: "I needed explicit fallback rules for two DNGs, and I wanted two confirmed photospheres to remain interactive instead of publishing them as flattened wide strips.",
                },
              ],
            },
          ],
        },
        {
          id: "constraints",
          heading: "The Rules I Set Before Optimising",
          blocks: [
            {
              type: "callout",
              accent: "orange",
              text: "I made the source folder read-only. The pipeline never renames, moves, edits, strips, or deletes an original, and I verify every source checksum again after processing.",
            },
            {
              type: "paragraph",
              text: "For the first version, I kept delivery local and static, left categories and tags empty, drafted factual alt text for review, avoided creative colour grading, and refused to upscale an image. I also preserved reduced-motion behavior and deferred each panorama until someone chose to open it.",
            },
          ],
        },
        {
          id: "source-audit",
          heading: "What I Found Before Processing",
          blocks: [
            {
              type: "metrics",
              items: [
                { value: "22", label: "Recognised photographs" },
                { value: "541 MP", label: "Source pixels audited" },
                { value: "7", label: "GPS-bearing sources" },
              ],
            },
            {
              type: "paragraph",
              text: "I was working with twenty standard rasters and two DNGs. I used GPano XMP to confirm that two files were genuine equirectangular photospheres. Six other files had a 2:1 ratio, but I kept them as ordinary photographs because aspect ratio alone was not enough evidence of their projection type.",
              emphasis: ["aspect ratio alone was not enough evidence"],
            },
            {
              type: "paragraph",
              text: "I found no exact duplicate groups with SHA-256. Filename association and a perceptual review revealed two likely edit/original groups, so I confirmed which versions I wanted to publish and excluded the duplicates by checksum. I left every source file untouched.",
            },
          ],
        },
        {
          id: "architecture",
          heading: "The Pipeline I Chose",
          blocks: [
            { type: "diagram", kind: "photography-pipeline" },
            {
              type: "paragraph",
              text: "I derive each stable public ID from a sanitized source stem and the first eight characters of its SHA-256 hash. For the cache key, I combine the full source checksum with the processing-profile, Sharp, and libvips versions. That lets me skip unchanged work on a warm rerun without trusting modification times.",
            },
          ],
        },
        {
          id: "standard-images",
          heading: "The Standard Raster Path",
          blocks: [
            {
              type: "paragraph",
              text: "For standard images, I use Sharp 0.34.5 and libvips 8.17.3 to apply EXIF orientation, flatten any alpha channel, convert to sRGB, and create four uncropped WebP roles. I set thumb to a 360 px long edge at quality 55, grid to 1400 px at 72, viewer to 2800 px at 84, and the 32 px placeholder to quality 30.",
              emphasis: ["four uncropped WebP roles"],
            },
            {
              type: "paragraph",
              text: "I rely on Sharp's default metadata stripping for public derivatives. I calculate dominant colours from the generated grid image so the contact-sheet wells stay stable, and I reuse the tiny WebP as the viewer blur data URL. I apply no creative sharpening or grading in the pipeline.",
            },
          ],
        },
        {
          id: "dng-path",
          heading: "RAW Files Without Pretending",
          blocks: [
            {
              type: "paragraph",
              text: "I did not have ExifTool, darktable, RawTherapee, or another full RAW developer available on the machine. Both DNGs did contain sufficiently large embedded 8-bit previews: one at 3456 × 4608 after orientation and one at 1928 × 2560. Rather than imply that I had developed the RAW files, I record both outcomes explicitly as extracted from embedded preview.",
              emphasis: ["extracted from embedded preview"],
            },
            {
              type: "callout",
              accent: "neutral",
              text: "If either preview had only been a small thumbnail, I would have required a manual conversion. I do not treat every decodable DNG payload as automatically suitable for a full-screen result.",
            },
          ],
        },
        {
          id: "panorama-path",
          heading: "Keeping the Photospheres Spherical",
          blocks: [
            {
              type: "paragraph",
              text: "I keep each confirmed panorama as an uncropped, 8192 px equirectangular JPEG at quality 88 and re-inject its GPano XMP after optimisation. I generate separate centre posters for the thumb and grid roles so browsing never downloads a compressed panoramic strip.",
            },
            {
              type: "paragraph",
              text: "I wrote the validator to reopen both public panoramas, confirm ProjectionType=equirectangular and UsePanoramaViewer=True, and measure their normalized left/right seam scores. They scored 0.0237 and 0.0249 against my 0.35 review threshold.",
            },
            {
              type: "paragraph",
              text: "I split panorama loading into deliberate stages. When someone opens one, Next.js dynamically loads the panorama component; only then does the component import Three.js and request the full equirectangular file. I keep the normal poster visible until the texture becomes interactive, and I set both photospheres to start at a 180-degree yaw from their previous default.",
            },
          ],
        },
        {
          id: "responsive-delivery",
          heading: "Download the Detail the Current Context Needs",
          blocks: [
            { type: "diagram", kind: "photo-delivery" },
            {
              type: "paragraph",
              text: "I wrote the grid sizes string around the actual two-, three-, and four-column layouts after page gutters. I made only the first grid frame eager and high-priority, left the other nineteen lazy, and gave the filmstrip 360 px thumbs instead of making it repeat the grid assets.",
            },
            {
              type: "paragraph",
              text: "I mount only the active viewer asset in the lightbox. After it decodes, I use a generation token to prefetch the previous and next viewer files; rapid navigation invalidates stale work. I added performance marks for click-to-decode, adjacent readiness, and panorama open-to-interactive timing so I could measure the real sequence.",
            },
            {
              type: "paragraph",
              text: "I give only the selected frame a temporary photo-active View Transition name. During open and close, I move that identity between the loaded grid image and the active viewer or panorama poster. Keeping the other nineteen frames in the root snapshot prevents them from floating above the lightbox.",
            },
            {
              type: "paragraph",
              text: "I chose not to virtualize the gallery. It does not use JavaScript virtualization because Next/Image already defers off-screen network work, and I reserve every frame's aspect ratio; unmounting masonry items would have added observer state, blank back-scrolls, and repeat decodes for only twenty photographs. When the page still felt heavy, my scroll profile pointed to the route-wide Lenis 0.1 interpolation instead. I switched Photography to immediate scrolling while keeping the smooth-scroll treatment everywhere else.",
            },
          ],
        },
        {
          id: "privacy-accessibility",
          heading: "Privacy and Accessibility Share the Manifest Boundary",
          blocks: [
            {
              type: "paragraph",
              text: "I keep source paths, filenames, checksums, metadata findings, associations, warnings, and duplicate rationale inside a private audit. The generated client manifest exposes only stable IDs, role URLs, dimensions, safe camera fields, colours, blur placeholders, and alt-review state.",
            },
            {
              type: "paragraph",
              text: "I visually reviewed factual alt drafts for all twenty published items, but I keep them marked as drafts until final editorial approval. I reserve each exact aspect ratio in the grid and expose the same descriptions through the image-opening controls. I also kept keyboard arrows, Escape, focus return, reduced motion, and the panorama poster fallback intact.",
            },
          ],
        },
        {
          id: "measurements",
          heading: "Measured Output, Not a Claimed Score",
          blocks: [
            {
              type: "metrics",
              items: [
                { value: "172.5 MB", label: "Source selection" },
                { value: "28.9 MB", label: "All public roles" },
                { value: "1.43 ms", label: "Warm pipeline rerun" },
              ],
            },
            {
              type: "paragraph",
              text: "I measured a 6.55 MB median source size. The generated medians came down to 8.8 KB for thumbs, 116 KB for grid images, and 464 KB for standard viewers. Even after accounting for duplicated viewing roles, I measured a 45.85% median per-photo reduction and a 57.92% average reduction.",
            },
            {
              type: "paragraph",
              text: "The two full panoramas account for 16.08 MB of the 28.9 MB output, which justified keeping them behind interaction. My cold run took 28.53 seconds. On the final warm run, I skipped all twenty published sources in 1.43 ms while still rerunning the complete twenty-two-source audit and validating every published output.",
            },
            {
              type: "paragraph",
              text: "In a cache-disabled local production run at 1440 × 1000, I measured 1.18 MB of initial transfer, including 201 KB of image transfer, with zero initial layout shift and no panorama request. The active viewer decoded 63.2 ms after click, adjacent prefetch completed 9.6 ms later, and the panorama became interactive in 541 ms. At 390 × 844 with a 3× device scale and emulated 4G, I measured 1.75 MB of initial transfer, a 1.31 s LCP, and again zero layout shift. A 180 px wheel step reached 157 px in 10 ms and settled in 60 ms on Photography; the unchanged smooth route reached 35 px at 10 ms and remained at 150 px after 250 ms. I treat these as local lab observations, not field performance claims.",
            },
          ],
        },
        {
          id: "decisions",
          heading: "Choices I Made—and What I Rejected",
          blocks: [
            {
              type: "list",
              items: [
                {
                  title: "Local assets over a CDN",
                  text: "I kept the twenty published photographs in a source-controlled workflow. A CDN would have added operational complexity before the collection's scale required it.",
                },
                {
                  title: "WebP over AVIF",
                  text: "I chose WebP because it kept encoding fast and predictable in the existing Next.js path. I did not add AVIF without a representative benchmark showing that a second format would improve this collection.",
                },
                {
                  title: "Role-specific files over one master",
                  text: "I generated separate files because the filmstrip, masonry grid, viewer, and panorama have materially different jobs. One master would have made the browser repeatedly decode or request detail it did not need.",
                },
                {
                  title: "Adjacent prefetch over preload-all",
                  text: "I warm only the two likely next images after the active frame decodes. That keeps hidden viewer files from competing with the initial grid delivery.",
                },
                {
                  title: "Interactive panoramas over flattened strips",
                  text: "I kept the photospheres navigable because the interaction is part of those photographs. Their larger files and rendering code are loaded only when a visitor chooses to open them.",
                },
              ],
            },
          ],
        },
        {
          id: "tradeoffs",
          heading: "The Cost of Doing It Deliberately",
          blocks: [
            {
              type: "paragraph",
              text: "I accepted more machinery than copying one JPEG into public: a processing profile, cache, typed manifest, private review artifacts, validation reports, and four common roles per standard photograph. That extra metadata and storage is the cost of making the output reproducible and context-aware.",
            },
            {
              type: "paragraph",
              text: "I also kept automatic RAW handling intentionally conservative. Embedded previews were adequate for this set, but I would manually convert future DNGs—or add a dedicated developer—when their previews are not sufficient. Panoramas remain my largest files, and the alt text still needs final human approval.",
            },
          ],
        },
        {
          id: "outcome",
          heading: "A Gallery With Context-Sized Detail",
          blocks: [
            {
              type: "paragraph",
              text: "I now send only the detail needed for browsing, inspecting, or exploring a photosphere. The complete public derivative set is 83% smaller than my untouched selection in aggregate, while the role-aware comparison accounts for duplicated viewing roles at a 57.92% average per-photo reduction.",
              emphasis: [
                "only the detail needed for browsing, inspecting, or exploring a photosphere",
              ],
            },
            {
              type: "paragraph",
              text: "More importantly, I left the originals unchanged, kept GPS outside the public boundary, reserved layout space before download, and preserved the interaction that makes the two 360-degree photographs distinct.",
            },
          ],
        },
        {
          id: "next",
          heading: "What I Would Improve Next",
          blocks: [
            {
              type: "list",
              items: [
                {
                  title: "Editorial approval",
                  text: "I would finalize the factual alt-text drafts after one more editorial review.",
                },
                {
                  title: "RAW consistency",
                  text: "I would add a colour-managed RAW developer when the selection includes files whose embedded previews are not sufficient.",
                },
                {
                  title: "Curated viewing",
                  text: "I would store focal points, collections, and per-panorama starting views only after deliberately authoring them.",
                },
                {
                  title: "Delivery scale",
                  text: "I would move derivatives to an image CDN only when collection size or deployment cost makes local assets the limiting factor.",
                },
              ],
            },
          ],
        },
      ],
    },
  },

  // ── More (compact list) ────────────────────────────────────────────────────
  {
    slug: "wallet-rn",
    title: "Wallet RN",
    description:
      "React Native wallet with encrypted local storage and camera card scanning for autofill.",
    category: "more",
    role: "Mobile Dev",
    team: "Solo",
    shipped: "2023",
    status: "OPEN SOURCE",
    tech: ["React Native", "Expo", "REST"],
    external: true,
    href: "https://github.com/Somu050600/wallet-app",
  },
  {
    slug: "portfolio-v1",
    title: "Portfolio - V1",
    description: "First Portfolio project",
    category: "more",
    role: "Frontend",
    team: "Self",
    shipped: "2024",
    status: "SHIPPED",
    tech: ["React", "NextJs", "Tailwind"],
    external: true,
    href: "https://github.com/Somu050600/portfolio",
  },
  {
    slug: "are-we-there-yet",
    title: "Are We There Yet",
    description:
      "Location-based Android alarm app: background geofencing, foreground services, full-screen alerts.",
    category: "more",
    role: "Full-Stack",
    team: "Hackathon",
    shipped: "2024",
    status: "SHIPPED",
    tech: ["Flutter", "Kotlin", "Android SDK", "Geofencing"],
    external: true,
    href: "https://github.com/Somu050600/are-we-there-at",
  },
  {
    slug: "node-bites",
    title: "Node Bites",
    description:
      "The Food Explorer App is a React-based application that allows users to explore various meal categories, view meals within those categories, and see detailed information about selected meals.",
    category: "more",
    role: "Frontend",
    team: "Hackathon",
    shipped: "2024",
    status: "SHIPPED",
    tech: ["React", "React Flow", "Tailwind"],
    external: true,
    href: "https://github.com/Somu050600/node-bites",
  },
];

export const projects: Project[] = projectDefinitions.map((project, index) => ({
  ...project,
  number: index + 1,
  // A card that teases a case study says exactly what the study's own
  // sub-heading says. Two hand-maintained blurbs for one project drifted apart
  // and read as two different pieces of work.
  description: project.caseStudy?.tagline ?? project.description,
}));

export const categoryLabels: Record<Exclude<Category, "more">, string> = {
  pro: "Professional",
  creative: "Creative",
};

export function getProjectsByCategory(category: Category): Project[] {
  return projects.filter((p) => p.category === category);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getCaseStudySlugs(): string[] {
  return projects.filter((p) => p.caseStudy && !p.external).map((p) => p.slug);
}

/**
 * Neighbours in printed order, so finishing a study has somewhere to go other
 * than the back button.
 */
export function getAdjacentCaseStudies(slug: string): {
  previous: Project | null;
  next: Project | null;
} {
  const written = projects.filter((p) => p.caseStudy && !p.external);
  const index = written.findIndex((p) => p.slug === slug);
  if (index === -1) return { previous: null, next: null };

  return {
    previous: written[index - 1] ?? null,
    next: written[index + 1] ?? null,
  };
}

export function getIndexProjects(): Project[] {
  return projects.filter((p) => p.category !== "more");
}

export function getMoreProjects(): Project[] {
  return projects.filter((p) => p.category === "more");
}

export const accentCalloutStyles: Record<
  Accent,
  { bg: string; border: string; text: string }
> = {
  blue: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    text: "text-blue-700 dark:text-blue-300",
  },
  teal: {
    bg: "bg-teal-500/10",
    border: "border-teal-500/30",
    text: "text-teal-800 dark:text-teal-300",
  },
  orange: {
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    text: "text-orange-800 dark:text-orange-300",
  },
  green: {
    bg: "bg-green-500/10",
    border: "border-green-500/30",
    text: "text-green-800 dark:text-green-300",
  },
  neutral: {
    bg: "bg-surface",
    border: "border-border-color",
    text: "text-ink-dim",
  },
};

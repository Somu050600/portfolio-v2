# Arweave + AR.IO hosting audit for eega.dev

Checked against repository commit `0c62aca` on 2026-08-25. All pricing and ArNS lookups were read-only; no wallet was loaded, no upload was made, no name was registered, and no DNS was changed.

## Executive summary

- The portfolio is a good **Arweave mirror** candidate. A complete static export was produced with six small, well-bounded source adjustments plus the three documented Next.js export settings.
- Migration difficulty is low-to-moderate: approximately one focused implementation day plus gateway QA. The resume build input, extensionless metadata image MIME types, and image performance deserve deliberate handling.
- The measured export is **40,474,574 bytes (38.600 MiB / 40.475 MB) across 466 files**.
- A conservative per-file Turbo quote is about **$1.61 / ₹154.42** for the files plus a simulated manifest. Conditional small-file eligibility reduces that to about **$1.34 / ₹128.02** if the wallet and subnet allowances are both available.
- A measured tiny text edit would cost about **$0.11 / ₹10.45** conservatively, or **$0.029 / ₹2.78** while the eligible free allowance remains. The build currently churns 2.51 MiB even without a source change.
- The only server-like feature is `/resume.pdf`. It can be emitted during export, but its hourly revalidation becomes a one-time build fetch and its redirect fallback is unsafe for a permanent artifact.
- The dominant data is photography: two panorama JPGs and their generated variants account for most of the export. The About portrait is also a significant browser-transfer regression when `next/image` is unoptimized.
- Recommendation: keep `eega.dev` on Vercel initially and publish a separately QA'd Arweave mirror at an ArNS name. Do not make Arweave primary until MIME behavior, resume failure handling, mobile image transfer, India latency, and a manual panorama run are verified through a real gateway.

## Scope and evidence labels

- **Measured** means observed in this checkout or its generated `out/` directory.
- **Documented** means stated by a linked current official AR.IO, Turbo, or installed Next.js document.
- **Estimated** means calculated from measured bytes and a current quote, without uploading.
- Browser checks used a generic Python static server bound to `127.0.0.1` and installed headless Chrome, never `next start`.

## Repository and build facts

| Fact | Finding |
| --- | --- |
| Framework | Next.js `16.2.7`, App Router |
| UI runtime | React / React DOM `19.2.4` |
| Package manager | Bun is intended by `bun.lock` and repository scripts; `packageManager` is not declared in `package.json` |
| Build | `bun run build`, which runs `npm run lint` via `prebuild`, then `next build` |
| Lint | `eslint --max-warnings=0` |
| Runtime public env | `NEXT_PUBLIC_INTRO_ONCE`; it is compiled into client behavior, not read by a server at request time |
| Build-tool env | `PHOTO_SOURCE_DIR`, only for the photo pipeline |
| App runtime | No middleware, API directory, server actions, cookie/header access, request-time SSR, or Node-only interactive route |
| Build network | Five `next/font/google` imports need Google font access in a clean build; `/resume.pdf` also fetches Google Drive during export |
| Vercel-specific packages | `@vercel/analytics@^2.0.1` and `@vercel/speed-insights@^2.0.0` in `app/layout.tsx` |

The normal build succeeded after the isolated worktree had the two already-declared Vercel packages installed. The original checkout's `node_modules` snapshot was stale for those declarations; `bun install --ignore-scripts` in the worktree added them and the temporary lockfile change was later restored. The successful normal build took 15.86 s: compile 4.8 s, TypeScript 2.9 s, and generation of 30 static pages 2.9 s. Every route in the Next summary was static (`○`) or SSG (`●`); `/resume.pdf` was shown as static with a one-hour revalidate annotation. The only build warning was:

```text
relative line-height utilities require that font-size be set
```

Without network permission, the clean build failed while fetching the five Google font families (Caveat, DotGothic16, JetBrains Mono, Poppins, and Roboto Condensed). With network access, it passed. This is a CI reproducibility dependency, not an Arweave runtime dependency.

## Static-export compatibility

| File / feature | Current behavior | Static-export status | Why | Required change | User-visible behavior change | Effort |
| --- | --- | --- | --- | --- | --- | --- |
| `next.config.ts` and `next/image` | Normal Next output and Vercel image optimizer | ⚠️ Small change | Arweave has no Next image server and plain static hosts need directory URLs | Add `output: "export"`, `images.unoptimized: true`, and `trailingSlash: true` | Larger direct image transfers unless responsive variants are pre-generated | Small |
| `app/home/work/[slug]/page.tsx` | Six data-backed case studies with metadata | ✅ Safe as-is | `generateStaticParams()` returned all six slugs and all six exported | None | None | None |
| `app/home/playground/[slug]/page.tsx` | Type Lab and Fluid Sim | ✅ Safe as-is | Both slugs are returned from `generateStaticParams()` and exported | None | None | None |
| Dynamic `[slug]` OG routes | One generated 1200×630 image per slug but also one-entry `generateImageMetadata()` | ⚠️ Small change | Next 16 synthesizes an internal `[__metadata_id__]` route that lacks `generateStaticParams()` in export mode | For single images, replace `generateImageMetadata()` with exported `alt`, `size`, and `contentType`; add `dynamic = "force-static"`; update `app/og-routes.test.ts` | Share images remain the same | Small |
| Static OG routes | Build-time `ImageResponse` with vendored fonts/assets | ✅ Safe as-is | All static cards emitted successfully | None | None | None |
| `app/apple-icon.tsx` | Generated PNG icon | ⚠️ Small change | Next demanded explicit static intent under `output: "export"` | Add `dynamic = "force-static"` | None | Trivial |
| `app/manifest.ts`, `app/robots.ts`, `app/sitemap.ts` | Generated from local configuration | ⚠️ Small change | Next demanded explicit static intent | Add `dynamic = "force-static"` | None | Trivial |
| `app/llms.txt/route.ts` | Generates public text from local configuration | ✅ Safe as-is | It already uses `dynamic = "force-static"`; export emitted a 2,374-byte `out/llms.txt` served as `text/plain` | None | None | None |
| `app/resume.pdf/route.ts` | Fetches Drive, validates `%PDF`, caches hourly, otherwise redirects to the Drive viewer | ⚠️ Semantics change | A static GET handler runs once at build. It cannot refetch hourly or decide a redirect per request | Prefer a fail-closed prebuild downloader and a static `public/resume.pdf` staging artifact | Drive updates require a new deploy; URL remains `/resume.pdf` | Small/medium |
| `app/home/work/page.tsx` | `permanentRedirect("/home")` | ⚠️ Minor difference | Export emits a client-understood redirect page; a generic file server first returns HTTP 200 rather than a server 308 | Prefer a plain page/link or gateway redirect only if HTTP status is important | Navigation still reaches `/home`; status/JS dependency differs | Small |
| `notFound()` in generated routes | Guards unknown slugs | ✅ Safe for known routes | Known params are exported and the site emits a static 404 | None | Unexpected slugs use the static fallback | None |
| Browser storage, theme, pixel picker/pet, command palette, clipboard | Client components and browser APIs after hydration | ✅ Safe as-is | No request-time server dependency | None | None | None |
| GSAP, View Transitions, Lenis, cursor behavior | Client-side progressive effects | ✅ Safe as-is | Browser feature detection/fallbacks are already local | None | None | None |
| Three.js panorama and Fluid Sim WebGL/canvas | Loads public assets in the browser | ✅ Static-safe; manual gateway QA needed | Assets and chunks are static; Fluid Sim created a canvas in Chrome. The panorama dialog/poster opened, but the automated smoke did not reach its inner WebGL canvas | No architecture change; run a real device/gateway pass | None expected | QA only |
| Vercel Analytics / Speed Insights | Inject same-origin `/_vercel/...` scripts | ⚠️ Safe but ineffective | A generic host returned 404 for both scripts; the site continued to work but no metrics were sent | Conditionally render only on Vercel or remove for the Arweave build; add neutral analytics only if metrics are genuinely needed | Metrics absent on mirror | Small |
| Extensionless generated OG/icon files | Next metadata URLs such as `/home/.../opengraph-image/...` | ❓ Gateway test required | The generic Python server labeled them `application/octet-stream`, although HTML metadata says `image/png`. Uploader MIME inference for extensionless files was not proven without uploading | Verify ARIO Deploy tags in testnet/dry-run or copy generated images to `.png` paths/set explicit `Content-Type` tags | Bad MIME could break link previews | Small/medium |

No `cookies()`, `headers()`, `draftMode()`, `connection()`, `use server`, request-time `NextRequest`/`NextResponse`, middleware/proxy, rewrite/header config, `no-store`, dynamic API route, or server-only interactive feature was found. `fetch()` with `next.revalidate` exists only in the resume handler.

## Build experiments

All experiments ran in `/private/tmp/portfolio-v2-arweave-audit` on branch `feat/arweave-static-export-audit`; the original checkout's local `next.config.ts` edit was not touched.

1. `bun run build` with the repository configuration: initially failed because the isolated dependency snapshot lacked the two declared Vercel packages and because Google Fonts were network-blocked. After an isolated install and allowed font fetch, it passed.
2. Add only `output: "export"`: failed on `/apple-icon` with Next's requirement for `dynamic = "force-static"` or a revalidate declaration.
3. Mark Apple icon static: failed on `/home/playground/[slug]/opengraph-image/[__metadata_id__]`, saying the route lacked `generateStaticParams()`.
4. Replace the one-item playground `generateImageMetadata()` API with a single static image contract: the same error then surfaced for the work OG route.
5. Apply the same minimal OG fix: manifest and robots then each required explicit static intent; sitemap was hardened consistently.
6. Build without `images.unoptimized`: Next 16 completed, but generated HTML referenced `/_next/image`, which does not exist in `out/`. This is a silent broken-image deployment, so the setting is required even though the build did not reject it.
7. Build without trailing slashes: emitted `.html` pages and direct deep links failed on a plain server without rewrite rules. The current [official AR.IO Next.js guide](https://docs.ar.io/build/guides/hosting-decentralised-apps/deploying-with-ario-deploy/) recommends all three settings and specifically says trailing slashes make URLs work on static hosting.
8. Final proof build with the minimum changes passed in 13.83 s (compile 4.9 s, TypeScript 2.8 s, 38 generated pages). It retained the existing line-height warning.
9. `bun test` during the experiment produced 161 passes and one expected failure: `app/og-routes.test.ts` still expected `generateImageMetadata()` on the two dynamic OG modules. This test must be adjusted in the real implementation. After temporary source restoration, the unmodified test suite passes as recorded in the final verification section.

The proof export emitted all of these URLs: `/`, `/home`, About, Experience, Photography, Playground index, both playground slugs, Work index, all six case-study slugs, `llms.txt`, `resume.pdf`, sitemap, robots, manifest, Apple icon, every static/dynamic OG image, and the static 404 files.

## Generic static-server and browser results

Every required route returned 200 on its expected generated path, and a deliberately missing path returned 404. Content types were correct for HTML, `llms.txt` (`text/plain`), `resume.pdf` (`application/pdf`), sitemap (`application/xml`), robots (`text/plain`), and manifest (`application/manifest+json`). The generic server itself supplied its own 404 body rather than Next's branded `404.html`; an Arweave manifest should designate `404.html` as its fallback.

Headless Chrome confirmed:

- full React hydration and App Router payload requests;
- deep-link and prefetch requests for case-study/navigation routes;
- theme toggle changed `dark` to `light` and persisted `localStorage.theme`;
- the theme customizer and command palette opened;
- the photo lightbox opened and adjacent viewer images loaded;
- Lenis initialized and the Fluid Sim route created a canvas;
- Type Lab rendered its four interaction modes and controls;
- the panorama dialog opened and its poster/chunks loaded;
- Vercel Analytics and Speed Insights each requested `/_vercel/.../script.js`, received 404, and did not prevent hydration.

Not fully automated: pointer feel, GSAP timing, View Transition visuals, cursor/pixel-pet animation quality, responsive nav at several viewport sizes, clipboard permission success, and the inner panorama WebGL canvas. Their code is client-only and the focused test suite covers helpers/components, but these still deserve a manual mobile/desktop pass through an actual AR.IO URL.

## Resume decision

The proof build fetched the current Drive file and emitted a valid **114,742-byte** PDF at `out/resume.pdf`. This proves feasibility, not the current fallback's production safety.

| Option | Stable `/resume.pdf` | Drive update needs redeploy | Cache/failure behavior | Complexity | Fit |
| --- | --- | --- | --- | --- | --- |
| Current GET handler evaluated at build | Yes | Yes | Whatever Drive returned at build becomes permanent. A build-time 307 fallback could produce the wrong artifact instead of failing | Lowest code diff, hidden risk | Not recommended unchanged |
| Explicit prebuild fetch, validate, then emit static PDF | Yes | Yes | Fail the build unless response is a validated PDF; CDN/gateway caches immutable deploy | Small script and CI network dependency | **Recommended** |
| Checked-in `public/resume.pdf` | Yes | Yes, plus commit | Most deterministic and offline; binary grows repository/history | Very low | Good if manual updates are acceptable |
| Link directly to Drive | No, unless retaining a redirect layer | No | Drive availability/permissions and URL UX become visible | Lowest | Acceptable fallback, weaker ownership |
| Hybrid server only for `/resume.pdf` | Yes | No for Drive changes | Preserves hourly refresh/fallback, but introduces routing, TLS, two origins, and another failure domain | Highest | Over-engineered for this portfolio |

Recommended implementation: `scripts/fetch-resume.ts` (or equivalent) downloads to a temporary file, checks status, `%PDF`, content length, and a reasonable maximum size, then atomically stages `public/resume.pdf` before `next build`. A failed fetch must fail CI; it must never silently turn a redirect/error HTML page into a permanent upload. Keep `/resume.pdf`, document that a Drive update is published only after a new deployment, and use long immutable caching per deployment.

## Output-size analysis

Measured from Snapshot A, byte-for-byte:

| Category | Files | Bytes | MiB | % of total |
| --- | ---: | ---: | ---: | ---: |
| Panorama JPGs | 2 | 16,079,776 | 15.335 | 39.73% |
| Photography viewer variants | 18 | 9,804,708 | 9.350 | 24.22% |
| Photography grid variants | 20 | 2,389,180 | 2.278 | 5.90% |
| OpenGraph images and layers | 16 | 2,327,528 | 2.220 | 5.75% |
| JavaScript chunks | 43 | 2,253,286 | 2.149 | 5.57% |
| About portrait and mask | 2 | 1,941,289 | 1.851 | 4.80% |
| HTML | 18 | 1,446,777 | 1.380 | 3.57% |
| Fonts | 149 | 1,304,400 | 1.244 | 3.22% |
| Next route payloads | 116 | 1,262,906 | 1.204 | 3.12% |
| Metadata and text | 20 | 640,268 | 0.611 | 1.58% |
| Panorama posters | 2 | 449,150 | 0.428 | 1.11% |
| CSS chunks | 5 | 248,686 | 0.237 | 0.61% |
| Photography thumbs | 20 | 186,236 | 0.178 | 0.46% |
| Resume PDF | 1 | 114,742 | 0.109 | 0.28% |
| Pixel-character previews | 5 | 13,971 | 0.013 | 0.03% |
| Other images | 6 | 7,075 | 0.007 | 0.02% |
| Photography placeholders | 20 | 3,616 | 0.003 | 0.01% |
| Next static manifests | 3 | 980 | 0.001 | <0.01% |
| **Total** | **466** | **40,474,574** | **38.600** | **100%** |

Decimal size is 40.475 MB; median file size is 7,720 bytes. Photography under `photos/generated/` totals 28,912,666 bytes (71.43%). OpenGraph output is 2,327,528 bytes (5.75%).

Largest files:

| Rank | File | Bytes | MiB |
| ---: | --- | ---: | ---: |
| 1 | `photos/generated/pxl-20220715-.../panorama.jpg` | 8,535,710 | 8.140 |
| 2 | `photos/generated/pxl-20220320-.../panorama.jpg` | 7,544,066 | 7.195 |
| 3 | `images/about/somu-portrait.png` | 1,923,978 | 1.835 |
| 4 | `photos/generated/pxl-20260405-073609.../viewer.webp` | 1,280,524 | 1.221 |
| 5 | `photos/generated/img20180730075510.../viewer.webp` | 944,800 | 0.901 |
| 6 | `photos/generated/20251219-000319.../viewer.webp` | 884,024 | 0.843 |
| 7 | `photos/generated/pxl-20260406-133217.../viewer.webp` | 824,160 | 0.786 |
| 8 | `_next/static/chunks/2w6tok3tozizk.js` | 725,272 | 0.692 |

The remaining top 20 are viewer variants between 0.32 and 0.55 MiB plus a 330,504-byte OG card. Reducing storage cost is not urgent at the current price, but panorama/browser latency is operationally relevant.

## What ARIO Deploy would upload

As checked 2026-08-25:

- [ARIO Deploy is the recommended official CLI](https://docs.ar.io/build/guides/hosting-decentralised-apps/deploying-with-ario-deploy/) and the package is `@ar.io/deploy`. It uploads the folder through Turbo, creates a path manifest with a fallback, and can update an ArNS record.
- A folder upload creates individual data items for files and a separate [Arweave path manifest](https://docs.ar.io/build/upload/manifests/). The manifest maps friendly paths to the file data-item IDs and is itself uploaded/billed.
- [Deduplication is on by default](https://docs.ar.io/sdks/ario-deploy/deduplication/): each file is hashed, unchanged hashes reuse earlier transaction IDs, and only new/modified content uploads. Local state is `.ario-deploy/transaction-cache.json`, an LRU cache of 10,000 entries. The official GitHub Action handles dedupe caching.
- Small items up to **105 KiB (107,520 bytes)** are only *eligible* for the free tier. [Official Turbo rules](https://docs.ar.io/build/upload/turbo-credits) require the upload to fit both a per-wallet and per-subnet lifetime allowance. With no wallet allowed in this audit, the remaining allowance is unknown; conservative figures bill every item.
- The simulated manifest for 466 paths, an index, and a 404 fallback was 48,261 bytes and quoted 548,725,942 winc ($0.001933 / ₹0.185). Actual bytes/ID strings can vary slightly. It is free-eligible only while both allowances remain.
- An ArNS record update is a signed Solana action, separate from Turbo storage. It needs a small Solana network transaction fee; no material recurring name-registration payment is documented for changing the ANT target. Keep a little SOL in the authority wallet and verify a live gas estimate before automation.

## Dedupe and output churn

Snapshots used SHA-256 for every output file. “New unique bytes” deduplicates identical hashes within the build and excludes hashes already present in the prior snapshot—the closest local simulation of ARIO Deploy's cache.

| Comparison | Added | Removed | Same path, changed hash | Unchanged | Changed-path bytes | New unique hashes / bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A → B, no-op rebuild | 3 | 3 | 150 | 313 | 3,346,086 | 88 / 2,514,786 |
| A → C, one-word case-study edit | 5 | 5 | 151 | 310 | 3,477,885 | 91 / 2,646,555 |

The output is not deterministic. Next generated a new build ID directory, and `lib/seo.ts` executes `new Date().toISOString()` at module load, embedding a fresh “last updated” value throughout HTML and React Server Component payloads. Build-ID directory files themselves had reusable content hashes, but the ID and timestamp propagated through many files. A one-word edit added only 131,769 new unique bytes beyond the no-op baseline, including replacement JS chunks of 104,645 and 24,630 bytes; no OG image changed.

Before production, make build metadata deterministic: provide `generateBuildId` from a CI commit SHA and replace wall-clock `buildTime` with a stable source/commit date passed by CI. Rebuild twice and require the no-op new-unique count to approach zero. Do not claim zero until measured: Next may still embed build-specific data.

## Current pricing and cost scenarios

### Quote basis

Read-only calls used Turbo's official [payment-service byte quote endpoint](https://docs.ar.io/apis/turbo/payment-service/pricing), `https://payment.ardrive.io/v1/price/bytes/{byteCount}`, and `/v1/rates`. Pricing was checked at **2026-08-25T08:00:07Z (13:30:07 IST)**.

The returned rate was 12,014,096,983,795 winc per GiB, $42.326587835216 per GiB, and ₹4,055.219812684035 per GiB. This implies ₹95.8078/USD; [Investing.com's live USD/INR](https://ca.investing.com/currencies/usd-inr-historical-data) was 95.770 at 06:06:24 on the same date, a close independent cross-check. INR figures below use Turbo's simultaneous INR rate, not an assertion that Turbo charges INR.

| Data size | Exact bytes | Quote (winc) | USD | INR |
| --- | ---: | ---: | ---: | ---: |
| 1 MiB | 1,048,576 | 11,741,250,211 | $0.041365 | ₹3.9631 |
| 5 MiB | 5,242,880 | 58,671,316,554 | $0.206704 | ₹19.8038 |
| 10 MiB | 10,485,760 | 117,333,899,483 | $0.413376 | ₹39.6047 |
| Whole `out/` as one item (lower-bound comparison only) | 40,474,574 | 452,878,731,371 | $1.595527 | ₹152.8640 |

The folder is not one item. Turbo adds a per-data-item fee (the rates response reported 8,733,625 winc), so the relevant first-deploy figure sums 466 file quotes, not the monolithic quote.

### Scenarios

| Scenario | Measured/assumed new data | Conservative raw upload | Conditional small-file-free raw upload | Notes |
| --- | --- | ---: | ---: | --- |
| A. First deployment | 466 files, 40,474,574 bytes, plus simulated manifest | **$1.6118 / ₹154.42** | **$1.3363 / ₹128.02** | 413 files / 6,666,636 bytes are ≤105 KiB; only free if both allowances cover them. 53 files / 33,807,938 bytes remain billable. |
| B. No-op rebuild | 88 new unique hashes / 2,514,786 bytes | **$0.1038 / ₹9.95** including conservatively billed manifest | **$0.0290 / ₹2.78** if eligible small items/manifest are free | This should be much closer to zero after deterministic build metadata. |
| C. Tiny content edit | 91 new unique hashes / 2,646,555 bytes | **$0.1091 / ₹10.45** including manifest | **$0.0290 / ₹2.78** under free allowance | Only ~0.0053 USD more than the no-op baseline. |
| D. Add 1 MiB file | One new 1,048,576-byte item | **$0.0414 / ₹3.96** | Same; over free threshold | Manifest delta is tiny and excluded. |
| E. Add 8 MiB panorama | One new 8,388,608-byte item | **$0.3307 / ₹31.68** | Same | Manifest delta excluded. |
| F. Replace largest current panorama source | Five generated assets / 8,929,280 bytes, plus measured content-build churn | **$0.4612 / ₹44.19** | **$0.3806 / ₹36.46** | The actual variant set is panorama, poster, grid, thumb, placeholder. Old immutable data is not deleted or re-billed. |

These are quotes, not invoices. Every content version is permanent, but dedupe prevents paying again for cached unchanged hashes. The manifest is a separate data item; actual manifest churn depends on reused/new file transaction IDs.

### Funding/top-up fees are separate

Per [Turbo's current fee table](https://docs.ar.io/build/upload/turbo-credits):

- Raw upload cost above is the credits consumed by storage.
- Topping up with **ARIO on Solana or Base has no Turbo top-up fee**.
- **All other top-up methods, including fiat/card, currently add 35%**. A conservative $1.6118 first deployment would therefore require about $2.176 of value / ₹208.47 through a 35%-fee route, before any card/FX treatment. No extra Turbo fee is charged when credits are spent.
- Crypto funding also pays the relevant chain transaction fee. A 1.1 on-demand buffer is a maximum funding cushion, not an extra storage charge; unused credits stay in the wallet and are non-refundable.
- x402 may have a facilitator fee. It is not included.
- ArNS registration and conventional custom-domain/router hosting are separate below.

## ArNS analysis

ArNS names resolve as `<name>.ar.io` (and through other compatible gateways), while their ANT record can move to a new manifest ID. [Official registration rules](https://docs.ar.io/learn/arns/name-registration/) support leases of one to five years and permanent purchase; expired leases have a two-week grace period. [Pricing](https://docs.ar.io/learn/arns/pricing-model/) depends on length, registration type, demand factor, and returned-name premiums, so a four-character name is expensive and all quotes are time-sensitive.

At 2026-08-25T08:00:36–53Z, the official read-only production quote endpoint returned:

| `eega` option | Name price | Total quote with ANT spawn | Approx USD / INR at simultaneous Turbo rates |
| --- | ---: | ---: | ---: |
| 1-year lease | 43,358.052 ARIO | 14,013,254,687,633 winc | $49.37 / ₹4,730.01 |
| 5-year lease | 72,263.420 ARIO | 22,755,424,479,388 winc | $80.17 / ₹7,680.83 |
| Permabuy | 180,658.550 ARIO | 55,538,561,198,471 winc | $195.67 / ₹18,746.40 |

The production quote URL was `https://payment.ardrive.io/v1/arns/price/buy-record/eega?type=...`. It returned a purchasable quote and `https://eega.ar.io/` returned 404, which is **consistent with** availability but is not a purchase-time guarantee: a 404 can also mean an unresolved/bad target and another buyer can act at any time. Recheck in the [official ArNS app](https://arns.ar.io) immediately before any decision.

The `mARIO` amount is the on-chain name price; the winc total includes the quoted ANT-spawn surcharge. Current CoinGecko market data was about $0.001077/ARIO with very thin reported volume, so slippage can make a token purchase differ from the winc/fiat quote. Keep registration cost separate from uploads. Updating the ANT target on later deploys needs a Solana signature and network gas, not another lease purchase.

Given the four-character premium, consider a longer available name before buying. A one-year lease is the least irreversible test; permabuy only makes sense after the mirror proves useful.

## Keeping eega.dev

### Option 1 — Vercel primary, Arweave mirror

```text
eega.dev ───────────────► Vercel production
                              │ normal Next image optimization + telemetry

chosen-name.ar.io ──────► AR.IO gateway ──────► ArNS/ANT ──────► Arweave manifest
```

No production DNS change, no regression risk for current visitors, and a permanent independent copy is available. Storage is decentralized; `chosen-name.ar.io` access still depends on the selected public gateway domain, though the same name can resolve through other AR.IO gateways. This is the recommended first phase.

### Option 2 — Public gateway or edge proxy for eega.dev

A bare CNAME from `eega.dev` to `eega.ar.io` is not a complete safe design: apex DNS may not allow ordinary CNAMEs, the gateway's wildcard TLS certificate does not cover `eega.dev`, and Host-header/custom-domain handling must be supported. A Cloudflare Worker/reverse proxy can terminate TLS and proxy the ArNS URL, but Cloudflare plus the chosen upstream becomes a centralized access layer. Storage remains permanent; the branded route is only as available/censor-resistant as that edge.

If used: put `www` on a CNAME to the edge, use apex ALIAS/ANAME or provider flattening to the edge, issue a certificate for both names, redirect one canonical host, preserve query/path and correct MIME/cache headers, and keep the direct ArNS URL as an escape hatch.

### Option 3 — Official Wayfinder Router at the custom domain

[Wayfinder](https://docs.ar.io/learn/wayfinder/) can route across multiple gateways, verify content, and fail over. The [Wayfinder Router](https://docs.ar.io/build/run-wayfinder-router/quick-start/) supports `ROOT_HOST_CONTENT=<ArNS name or tx id>` so `https://eega.dev/path` serves the chosen manifest. Point apex/www DNS to the router's managed VM/container or an edge that can run it; terminate TLS there and protect the admin port. Configure network gateway discovery, verification, and a production routing strategy.

This is the best official route if Arweave becomes primary, but the router host/DNS/TLS is still a conventional operational dependency. It decentralizes and verifies its upstream retrieval; it does not make the user's first hop magically decentralized. Running a full AR.IO gateway is heavier and unjustified for a personal portfolio.

No India performance claim is possible without a deployed target. Vercel currently gives a mature CDN/image path. An AR.IO public gateway may fetch 7–9 MiB panoramas on first access; a self-hosted router's speed depends on its region, cache, selected gateways, and TLS edge. Before primary cutover, collect cold/warm RUM from Bengaluru/Hyderabad and compare LCP, panorama start, error rate, and cache headers on mobile networks.

## Image and runtime performance

Static export changes storage far less than it changes some browser transfers.

- **About portrait:** source PNG is 1,923,978 bytes at 1122×1402. With `unoptimized`, every viewport downloads that whole file. A local Sharp approximation of the current Vercel WebP quality produced 13,544 bytes at 384 px, 27,756 at 640 px, and 59,552 at source width—roughly 32× to 142× smaller than the static PNG. Exact Vercel responses can differ, but the regression is clearly material. Pre-generate responsive AVIF/WebP portrait variants and use `<picture>` or a static custom loader before primary cutover.
- **Photography grid:** the pipeline already emits 20 bounded `grid.webp` files totaling 2,389,180 bytes. Static export serves these directly. Vercel may recompress a grid request, but existing responsive derivatives solve most of the problem.
- **Photography viewer:** 18 pre-generated WebP viewer files total 9,804,708 bytes. The lightbox/prefetch code loads these direct URLs even on Vercel, so hosting changes little.
- **Panoramas:** Three.js loads two 8192×4096 JPEGs directly (8,535,710 and 7,544,066 bytes) after posters. These transfers are essentially unchanged between Vercel and static hosting, but gateway cold latency matters. Keep poster-first/lazy behavior and consider tiled/multi-resolution panoramas only if field measurements justify the complexity.
- **Case-study and other `next/image` uses:** inspect every unoptimized source for oversized originals. Their aggregate is smaller than the portrait/photo set, but they lose responsive optimization too.
- **Fonts:** 149 emitted font files total 1.24 MiB. The site vendors the actual build output, but the build still downloads Google fonts. Vendoring the five static font inputs would make CI repeatable and avoid supply/network failures.

## Analytics outside Vercel

Installed package source confirms default endpoints `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`, with event/vitals endpoints under the same base. The real static-server run returned 404 for both scripts. The components do not provide usable metrics and are not true no-ops; they add two failed requests per page load while the rest of the site continues normally.

For a mirror, conditionally omit both components using a build-time host target (for example, `NEXT_PUBLIC_DEPLOY_TARGET=arweave`) while keeping them on Vercel. Do not add another analytics provider unless mirror usage data is actually needed; a provider-neutral service reintroduces a network/privacy dependency and may not be worth it for a permanent portfolio.

## Security and permanence review

Measured checks on `out/` found:

- no `.env` files, private-key formats, wallet files, internal Markdown/docs, or JavaScript source maps;
- no obvious API keys, secret-key patterns, mnemonic/seed phrases, or the original checkout's private development IP;
- no hidden admin/API endpoint or server bundle;
- only the expected public environment-controlled intro behavior in client code;
- the public contact configuration—including email, phone/WhatsApp links, social profiles, and the Drive resume file ID—is embedded in client JS, HTML, and structured data;
- the full resume PDF and portfolio photographs would become permanent;
- processed photography config exposes curated public camera/year metadata. No GPS/latitude/longitude marker was found in generated output. Panorama JPEG XMP deliberately retains GPano projection metadata and also contains capture timestamps, source-photo counts, and pose headings.

Manual pre-upload checklist:

- explicitly consent to permanent publication of the phone number, email, WhatsApp link, full resume contents, Drive file ID, face/photo subjects, camera metadata, panorama timestamps, and pose headings;
- inspect the PDF for home address, signature, document IDs, or outdated contact details;
- inspect every photo subject and location context for third-party consent;
- rerun secret scanning against the final export, not the repository;
- verify extensionless image Content-Type tags through an ephemeral testnet or read-only deploy plan before mainnet;
- use a dedicated least-funded deployment wallet and separate Solana ArNS authority; store both only in CI secrets, never repository/cache artifacts;
- remember that removing a path from a later manifest does not erase the earlier Arweave data item.

## Recommended architecture

Ship a mirror first:

```text
Git main
   │
   ├─ existing Vercel build ───────────────► eega.dev
   │
   └─ deterministic static build
          ├─ fail-closed resume fetch
          ├─ exported responsive portrait
          ├─ secret/permanence scan
          ├─ generic-server browser QA
          └─ ARIO Deploy dedupe ─► manifest ─► chosen-name.ar.io
                                      │
                                      └─ immutable file data items on Arweave
```

Keep Arweave deploy manual (`workflow_dispatch`) at first. Require a human confirmation of the exact export hash/size and permanence checklist. Keep `.ario-deploy/transaction-cache.json` in CI's protected cache (or commit it only after confirming it contains transaction IDs/hashes and no credentials). Later, if mirror reliability and India performance are good, evaluate Wayfinder Router for `eega.dev`; do not cut over solely because the storage price is low.

## Smallest implementation plan if proceeding

1. **`next.config.ts`** — add export output, trailing slash, unoptimized images, and a deterministic `generateBuildId` derived from an explicit CI commit environment variable. Preserve the existing local `allowedDevOrigins` choice outside this audit branch.
2. **`app/apple-icon.tsx`, `app/manifest.ts`, `app/robots.ts`, `app/sitemap.ts`** — add `export const dynamic = "force-static"`.
3. **`app/home/work/[slug]/opengraph-image.tsx` and `app/home/playground/[slug]/opengraph-image.tsx`** — use the single-image static metadata contract and keep `generateStaticParams()` for every slug.
4. **`app/og-routes.test.ts`** — assert exported `alt`/`size`/`contentType`, every slug's generated response, and absence of the internal metadata-id export failure.
5. **`scripts/fetch-resume.ts` (new), `package.json`, and `app/resume.pdf/route.ts`** — replace the runtime route with a fail-closed prebuild fetch that stages `public/resume.pdf`; remove the route once URL parity is tested. Add a test that rejects HTML/redirect/non-PDF responses.
6. **`lib/seo.ts`** — replace wall-clock build time with a deterministic, supplied source/commit timestamp; add a reproducibility check that two no-op builds have identical hashes except an explicitly documented allowlist.
7. **About portrait assets and `components/home/ThemeTintedPortrait.tsx`** — add responsive WebP/AVIF derivatives and static `<picture>`/loader behavior. Keep the existing shirt mask.
8. **`app/layout.tsx`** — omit Vercel telemetry on the Arweave target.
9. **`package.json` / `bun.lock`** — add the pinned `@ar.io/deploy` dev dependency and non-spending build/verify scripts. Keep an actual deploy command guarded and manual.
10. **`.github/workflows/arweave-mirror.yml` (new)** — Bun install/build, resume fetch, tests/lint, hash/size/permanence scan, generic-server smoke, protected dedupe cache, then an explicitly approved deployment with dedicated secrets. Start with manual dispatch.
11. **Deployment config/docs** — set index/fallback, verify extensionless MIME tagging, record the ArNS target/TTL, and document rollback as moving the ArNS pointer to a prior manifest (old data remains permanent).

## Risks and trade-offs

- Permanent mistakes cannot be erased; this matters more than the ~$1.61 first upload price.
- Four-character `eega` naming costs tens/hundreds of dollars and ARIO market liquidity is thin; storage itself is cheap.
- `output: "export"` silently allowed broken `/_next/image` URLs until `unoptimized` was set.
- The resume can fail or go stale at build time and no longer refreshes hourly.
- The About portrait becomes a multi-megabyte mobile transfer without additional responsive assets.
- No-op builds currently cost nonzero credits because of timestamps/build IDs.
- A public gateway or edge proxy can centralize access even when storage is decentralized.
- Conventional DNS/TLS and any Wayfinder Router host remain operational dependencies.
- First-load performance in India is unmeasured and large panoramas magnify gateway/cache differences.
- Extensionless image MIME behavior is not proven on a real AR.IO gateway without an upload; testnet should be the next safe verification step.

## Final recommendation

I would personally ship **Vercel primary + an Arweave mirror**, after the resume is fail-closed, the portrait is responsive, build metadata is deterministic, telemetry is disabled for the mirror, and extensionless image MIME behavior has passed testnet/gateway QA. I would not fully migrate `eega.dev` yet: the storage/export case is strong, but the access-layer, image-performance, and permanence trade-offs are not improved merely by replacing a mature CDN with one public gateway. Revisit a Wayfinder-backed primary only after measured India performance and several routine mirror updates demonstrate that the operational path is boring and reliable.

## Sources checked

Official/current sources checked 2026-08-25:

- [Deploying with ARIO Deploy](https://docs.ar.io/build/guides/hosting-decentralised-apps/deploying-with-ario-deploy/)
- [ARIO Deploy deduplication](https://docs.ar.io/sdks/ario-deploy/deduplication/)
- [Arweave path manifests](https://docs.ar.io/build/upload/manifests/)
- [Turbo byte pricing API](https://docs.ar.io/apis/turbo/payment-service/pricing)
- [Turbo credits, free eligibility, and fees](https://docs.ar.io/build/upload/turbo-credits)
- [ArNS overview](https://docs.ar.io/learn/arns/), [registration](https://docs.ar.io/learn/arns/name-registration/), and [pricing](https://docs.ar.io/learn/arns/pricing-model/)
- [Wayfinder protocol](https://docs.ar.io/learn/wayfinder/) and [Wayfinder Router quick start](https://docs.ar.io/build/run-wayfinder-router/quick-start/)
- [AR.IO token identity](https://docs.ar.io/learn/token/) and [CoinGecko ARIO market reference](https://www.coingecko.com/en/coins/ar-io-network)
- [Investing.com USD/INR reference](https://ca.investing.com/currencies/usd-inr-historical-data)

## Final verification record

Temporary content edits, static-export flags, metadata-route experiments, and the isolated install's `bun.lock` change were restored after measurement. The generated `out/` and snapshots remained only as ignored/temporary evidence. The final worktree status and verification commands are recorded in the handoff; the only intended tracked change is this report.

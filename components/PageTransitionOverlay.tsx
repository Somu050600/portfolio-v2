"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useContext, useEffect, useRef } from "react";
import {
  PageTransitionContext,
  type CoverOptions,
} from "@/lib/page-transition-context";
import { setMorphPending } from "@/lib/morph";
import { homeSectionIndex } from "@/lib/home.config";
// TEMPORARY: circle-origin bug instrumentation. Remove with lib/vt-debug.ts.
import {
  animationsSnapshot,
  applyVtGroupAnimFlag,
  browserSnapshot,
  isVtDebug,
  mountOriginMarker,
  forcePxClip,
  pseudoStyles,
  revealDuration,
  unmountOriginMarker,
  viewportSnapshot,
  vtReportFlush,
  vtReportStart,
  vtStage,
} from "@/lib/vt-debug";

/**
 * Handles all page transitions via the View Transitions API, the same pattern as
 * the theme toggle slant-wipe, but with a circle growing from the click origin.
 *
 * How it works (mirrors the theme-toggle pattern exactly):
 *   1. startViewTransition(callback) → browser snapshots the OLD page.
 *   2. callback: calls router.push(), then waits for a Promise.
 *   3. usePathname() detects the new route is committed → resolves the Promise.
 *   4. browser snapshots the NEW page.
 *   5. html[data-vt-nav] selects the clip-path keyframes in globals.css for
 *      ::view-transition-new(root), so the new page's content grows in. The
 *      origin, radius and duration are passed as --vt-* custom properties.
 *
 * ::view-transition-new(root) IS the new page, so the circle reveals real /home
 * content, not a blank disc.
 *
 * Fallback: no VT support or prefers-reduced-motion → plain router.push().
 */
export default function PageTransitionOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const { _register, _notifyTransitionComplete } = useContext(
    PageTransitionContext,
  );

  const prevPathRef = useRef(pathname);
  const resolveNavRef = useRef<(() => void) | null>(null);
  const activeRef = useRef(false);
  const initialNotifyRef = useRef(false);

  const handleCover = useCallback(
    async ({
      href,
      originEl,
      originPoint,
      morph,
      slide,
      shade,
      direction,
      reducedMotion: reducedMotionOverride,
    }: CoverOptions) => {
      if (activeRef.current) {
        setMorphPending(null);
        return;
      }

      // Only suppress Next's scroll-to-top on a back-navigation, where our
      // scroll-restore re-applies the saved position and Next's reset would
      // clobber it. Forward navs still scroll to top (e.g. a case study should
      // open at the top, and its morph must snapshot the hero at the top).
      const keepScroll = direction === "backward";

      const reducedMotion =
        reducedMotionOverride ??
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!document.startViewTransition || reducedMotion) {
        router.push(href, { scroll: !keepScroll });
        return;
      }

      activeRef.current = true;

      // Directional vertical push between home sections. Tag <html> so the
      // scoped CSS (app/globals.css) names the content pane and picks keyframes;
      // the name is applied only while sliding so it never disturbs the
      // circle-reveal (root) or cs-* morph transitions.
      const root = document.documentElement;
      let slideActive = false;
      if (slide) {
        const from = homeSectionIndex(prevPathRef.current);
        const to = homeSectionIndex(href);
        const dir = from === -1 || to === -1 || to >= from ? "up" : "down";
        // Both snapshots are clipped to one viewport from the element's top;
        // resetting scroll first keeps the old snapshot top-aligned like the new.
        window.scrollTo(0, 0);
        root.dataset.slideDir = dir;
        root.setAttribute("data-slide-active", "");
        slideActive = true;
      }

      const rect = originEl?.getBoundingClientRect();
      // Prefer the exact press point (originPoint), then the origin element's
      // center, then the viewport center.
      const ox =
        originPoint?.x ??
        (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
      const oy =
        originPoint?.y ??
        (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);
      // window.innerHeight is the *dynamic* viewport (shrinks while the mobile
      // address bar shows); the revealed page is min-h-screen (the *large*
      // viewport). Size the radius from the larger of the dynamic and layout
      // viewports so the circle always covers, leaving no uncovered strip on mobile.
      const vw = Math.max(window.innerWidth, document.documentElement.clientWidth);
      const vh = Math.max(
        window.innerHeight,
        document.documentElement.clientHeight,
      );
      const maxR = Math.ceil(Math.hypot(vw, vh)) + 50;

      if (isVtDebug()) {
        applyVtGroupAnimFlag();
        vtReportStart({ href, morph, slide, direction });
        vtStage("1_coverStart_oldDocument", {
          originPoint,
          originRect: rect ? rect.toJSON() : null,
          resolved: { ox, oy },
          radius: { vw, vh, maxR },
          viewport: viewportSnapshot(),
        });
        void browserSnapshot().then((info) => vtStage("0_browser", info));
      }

      let resolveFn!: () => void;
      const navCommitted = new Promise<void>((res) => {
        resolveFn = res;
      });
      resolveNavRef.current = resolveFn;

      // Percentages, not px: Chrome resolves clip-path on
      // ::view-transition-new(root) in device pixels, so px land at 1/dpr.
      const px = forcePxClip();
      const cx = px ? `${ox}px` : `${((ox / vw) * 100).toFixed(3)}%`;
      const cy = px ? `${oy}px` : `${((oy / vh) * 100).toFixed(3)}%`;
      // circle() percentage radii resolve against hypot(w,h)/√2.
      const radius = px
        ? `${maxR}px`
        : `${((maxR / (Math.hypot(vw, vh) / Math.SQRT2)) * 100).toFixed(2)}%`;

      const reveal = !morph && !slide;
      if (reveal) {
        root.dataset.vtNav = shade ? "shade" : "circle";
        root.style.setProperty("--vt-cx", cx);
        root.style.setProperty("--vt-cy", cy);
        root.style.setProperty("--vt-r", radius);
        root.style.setProperty(
          "--vt-duration",
          `${revealDuration(shade ? 700 : 1500)}ms`,
        );
      }

      try {
        const transition = document.startViewTransition(async () => {
          // Back-nav keeps scroll (scroll-restore re-applies it); forward navs
          // scroll to top so the destination (and its morph snapshot) is at top.
          router.push(href, { scroll: !keepScroll });
          await navCommitted;
          // Must happen before the NEW snapshot is taken so the marker gets its
          // own group and stays visible during the animation.
          if (isVtDebug()) {
            mountOriginMarker(ox, oy);
            vtStage("2_navCommitted_newDocument_preSnapshot", {
              viewport: viewportSnapshot(),
            });
          }
        });

        if (isVtDebug()) {
          transition.ready.then(
            () => {
              vtStage("3_transitionReady_pseudoTree", {
                clipMode: px ? "px (debug)" : "percent",
                clipPathTo: `circle(${radius} at ${cx} ${cy})`,
                viewport: viewportSnapshot(),
                pseudos: pseudoStyles(),
                animations: animationsSnapshot(),
              });
              window.setTimeout(
                () =>
                  vtStage("5_midAnimationPseudoGeometry", {
                    pseudos: pseudoStyles(),
                    animations: animationsSnapshot(),
                  }),
                300,
              );
            },
            (error) => vtStage("3_transitionSkipped", String(error)),
          );
        }

        await transition.finished;
      } finally {
        if (reveal) {
          delete root.dataset.vtNav;
          for (const name of ["--vt-cx", "--vt-cy", "--vt-r", "--vt-duration"]) {
            root.style.removeProperty(name);
          }
        }
        if (isVtDebug()) {
          vtStage("6_transitionFinished", { viewport: viewportSnapshot() });
          unmountOriginMarker();
          void vtReportFlush();
        }
        activeRef.current = false;
        resolveNavRef.current = null;
        if (slideActive) {
          root.removeAttribute("data-slide-active");
          delete root.dataset.slideDir;
        }
        _notifyTransitionComplete(prevPathRef.current);
      }
    },
    [router, _notifyTransitionComplete],
  );

  useEffect(() => _register(handleCover), [_register, handleCover]);

  // Fire on initial mount for direct URL loads, where no VT animation runs, so
  // subscribeTransitionComplete would never fire without this.
  useEffect(() => {
    if (initialNotifyRef.current || activeRef.current) return;
    initialNotifyRef.current = true;

    const rafId = requestAnimationFrame(() =>
      _notifyTransitionComplete(pathname),
    );

    return () => cancelAnimationFrame(rafId);
  }, [pathname, _notifyTransitionComplete]);

  // usePathname() changes when Next.js commits the new page to the DOM.
  // Resolving here hands the "new" snapshot timing back to startViewTransition.
  useEffect(() => {
    if (pathname === prevPathRef.current) return;
    prevPathRef.current = pathname;
    resolveNavRef.current?.();
    resolveNavRef.current = null;

    // Hard nav / back-forward, with no VT animation in flight.
    if (!activeRef.current) {
      requestAnimationFrame(() => {
        _notifyTransitionComplete(pathname);
      });
    }
  }, [pathname, _notifyTransitionComplete]);

  // No DOM needed: view transitions are a pure browser API.
  return null;
}

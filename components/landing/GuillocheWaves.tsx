"use client";

import {
  GUILLOCHE_SAMPLE_STEP,
  GUILLOCHE_STROKE_WIDTH,
  GUILLOCHE_VIEWBOX,
  GUILLOCHE_WAVELENGTHS,
  GUILLOCHE_X_FROM,
  GUILLOCHE_X_TO,
  getGuillocheLines,
  guillocheY,
  type GuillocheShift,
} from "@/lib/guilloche";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type GuillocheWaveMotion = {
  enabled: boolean;
  direction: "ltr" | "rtl";
  speed: number;
  harmonicSpeed: number;
  envelopeSpeed: number;
  bobAmplitude: number;
  bobPeriod: number;
  maxFps: number;
};

type GuillocheWavesProps = {
  amplitude: number;
  density: number;
  lightness: number;
  motion: GuillocheWaveMotion;
  className?: string;
  style?: CSSProperties;
  /** The server-rendered static SVG: first paint and reduced-motion state. */
  children: ReactNode;
};

/** Seconds over which the vertical bob eases in, so frame 0 matches the SVG. */
const BOB_RAMP_S = 1.5;
/** Per-line offset of the bob, so neighbouring lines don't move in lockstep. */
const BOB_LINE_OFFSET = 0.35;
/** Largest time step per frame; avoids jumps after a long stall. */
const MAX_DT_S = 0.1;
const COLOR_REFRESH_S = 0.25;
const MAX_DPR = 2;

/**
 * Animated layer for the guilloché. Draws the same geometry as the static SVG
 * onto a canvas with time-shifted phases, so the lines drift like water.
 *
 * - Frame 0 is the static engraving, so swapping SVG → canvas is invisible.
 * - Freezes on reduced motion (reads `data-motion` from the hero root).
 * - Pauses when off screen or when the tab is hidden.
 */
export function GuillocheWaves({
  amplitude,
  density,
  lightness,
  motion,
  className = "",
  style,
  children,
}: GuillocheWavesProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  const {
    enabled,
    direction,
    speed,
    harmonicSpeed,
    envelopeSpeed,
    bobAmplitude,
    bobPeriod,
    maxFps,
  } = motion;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!enabled || !wrapper || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const lines = getGuillocheLines(amplitude, density);
    const motionHost = wrapper.closest<HTMLElement>("[data-motion]");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dir = direction === "rtl" ? -1 : 1;
    const minFrameMs = 1000 / Math.max(1, maxFps) - 1;
    const bobOmega = bobPeriod > 0 ? (2 * Math.PI) / bobPeriod : 0;

    let time = 0;
    let rafId = 0;
    let lastTs: number | null = null;
    let lastDrawTs = 0;
    let onScreen = true;
    let hasDrawn = false;
    let color = "";
    let colorAge = Infinity;
    let dpr = 1;

    const isReduced = () =>
      motionHost
        ? motionHost.dataset.motion === "reduced"
        : reducedQuery.matches;

    const draw = () => {
      const { width, height } = canvas;
      if (width === 0 || height === 0) return;

      if (colorAge >= COLOR_REFRESH_S) {
        color = getComputedStyle(canvas).color;
        colorAge = 0;
      }

      const travel = dir * speed * time;
      const shift: GuillocheShift = {
        primary: -travel / GUILLOCHE_WAVELENGTHS.primary,
        harmonic: (-travel * harmonicSpeed) / GUILLOCHE_WAVELENGTHS.harmonic,
        envelope: (-travel * envelopeSpeed) / GUILLOCHE_WAVELENGTHS.envelope,
      };
      const bob = bobAmplitude * Math.min(1, time / BOB_RAMP_S);
      const sx = width / GUILLOCHE_VIEWBOX.width;
      const sy = height / GUILLOCHE_VIEWBOX.height;

      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const dy = bob * Math.sin(bobOmega * time + i * BOB_LINE_OFFSET);
        for (
          let x = GUILLOCHE_X_FROM;
          x <= GUILLOCHE_X_TO;
          x += GUILLOCHE_SAMPLE_STEP
        ) {
          const px = x * sx;
          const py = (guillocheY(x, line, shift) + dy) * sy;
          if (x === GUILLOCHE_X_FROM) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      // One path + globalAlpha mirrors the SVG's group opacity: crossings
      // don't double up in darkness.
      ctx.globalAlpha = lightness;
      ctx.strokeStyle = color;
      ctx.lineWidth = GUILLOCHE_STROKE_WIDTH * dpr;
      ctx.stroke();

      if (!hasDrawn) {
        hasDrawn = true;
        setActive(true);
      }
    };

    const tick = (ts: number) => {
      rafId = requestAnimationFrame(tick);
      if (lastTs === null) {
        lastTs = ts;
        lastDrawTs = ts;
        draw();
        return;
      }
      if (ts - lastDrawTs < minFrameMs) return;
      const dt = Math.min(MAX_DT_S, (ts - lastTs) / 1000);
      lastTs = ts;
      lastDrawTs = ts;
      time += dt;
      colorAge += dt;
      draw();
    };

    const sync = () => {
      const shouldRun = onScreen && !document.hidden && !isReduced();
      if (shouldRun && rafId === 0) {
        lastTs = null;
        rafId = requestAnimationFrame(tick);
      } else if (!shouldRun && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const w = Math.round(wrapper.clientWidth * dpr);
      const h = Math.round(wrapper.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        // Resizing clears the canvas; repaint the current (possibly frozen)
        // frame so a paused layer never goes blank.
        if (hasDrawn) draw();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);
    resize();

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      sync();
    });
    intersectionObserver.observe(wrapper);

    const attributeObserver = new MutationObserver(() => {
      colorAge = Infinity; // temperature/theme may have changed the ink
      if (rafId === 0 && hasDrawn) draw();
      sync();
    });
    if (motionHost) {
      attributeObserver.observe(motionHost, {
        attributes: true,
        attributeFilter: ["data-motion", "data-temperature", "class"],
      });
    }
    attributeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });

    document.addEventListener("visibilitychange", sync);
    reducedQuery.addEventListener("change", sync);
    sync();

    return () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      attributeObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedQuery.removeEventListener("change", sync);
    };
  }, [
    amplitude,
    density,
    lightness,
    enabled,
    direction,
    speed,
    harmonicSpeed,
    envelopeSpeed,
    bobAmplitude,
    bobPeriod,
    maxFps,
  ]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-waves={active ? "animated" : "static"}
      className={`pointer-events-none absolute inset-0 ${className}`.trim()}
      style={style}
    >
      {/* Swap is instant: the canvas's first frame is the static engraving. */}
      <div
        className="absolute inset-0"
        style={active ? { visibility: "hidden" } : undefined}
      >
        {children}
      </div>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={active ? undefined : { visibility: "hidden" }}
      />
    </div>
  );
}

export default GuillocheWaves;

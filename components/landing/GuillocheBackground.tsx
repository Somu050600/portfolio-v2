import {
  GUILLOCHE_STROKE_WIDTH,
  GUILLOCHE_VIEWBOX,
  getGuillochePaths,
} from "@/lib/guilloche";
import type { CSSProperties } from "react";
import GuillocheWaves, { type GuillocheWaveMotion } from "./GuillocheWaves";

/**
 * GuillocheBackground
 *
 * A full-bleed, engraving-style line field for the landing hero. Abstract
 * guilloché influence only, with no reproduction of any real banknote or
 * protected security-print artwork.
 *
 * The static SVG is rendered on the server (first paint, no-JS and
 * reduced-motion state). When `motion` is given, a small client layer
 * (GuillocheWaves) takes over with a canvas that drifts the same geometry
 * like water. The SVG paths stay out of the client bundle.
 *
 * Payload at the default settings (measured, 113 paths):
 * raw 75.8 KB · gzip 24.8 KB · brotli 13.3 KB
 */

type GuillocheBackgroundProps = {
  /** Wave height in viewBox units. Higher = more pronounced swell. */
  amplitude?: number;
  /** Vertical gap between lines in viewBox units. Lower = denser. */
  density?: number;
  /** Stroke opacity, 0–1. The main dial for how present the pattern feels. */
  lightness?: number;
  /** Fade pattern opacity behind the headline so type stays legible. */
  centreRelief?: boolean;
  /** Water-like drift. Omit (or `enabled: false`) for the static engraving. */
  motion?: GuillocheWaveMotion;
  className?: string;
};

const CENTRE_RELIEF_MASK =
  "radial-gradient(ellipse 46% 40% at 50% 46%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.78) 58%, #000 100%)";

export function GuillocheBackground({
  amplitude = 40,
  density = 11,
  lightness = 0.26,
  centreRelief = true,
  motion,
  className = "",
}: GuillocheBackgroundProps) {
  const paths = getGuillochePaths(amplitude, density);
  const maskStyle: CSSProperties | undefined = centreRelief
    ? { maskImage: CENTRE_RELIEF_MASK, WebkitMaskImage: CENTRE_RELIEF_MASK }
    : undefined;
  const animated = motion?.enabled === true;

  const svg = (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${GUILLOCHE_VIEWBOX.width} ${GUILLOCHE_VIEWBOX.height}`}
      // Maps the viewBox 1:1 onto the element box. Coverage is then guaranteed
      // at every viewport shape; the cost is that stroke widths would scale
      // non-uniformly, which vector-effect="non-scaling-stroke" cancels out.
      preserveAspectRatio="none"
      className={
        animated
          ? "absolute inset-0 h-full w-full"
          : `pointer-events-none absolute inset-0 h-full w-full ${className}`.trim()
      }
      style={animated ? undefined : maskStyle}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={GUILLOCHE_STROKE_WIDTH}
        opacity={lightness}
      >
        {paths.map((d, i) => (
          <path key={i} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );

  if (!motion || !animated) return svg;

  return (
    <GuillocheWaves
      amplitude={amplitude}
      density={density}
      lightness={lightness}
      motion={motion}
      className={className}
      style={maskStyle}
    >
      {svg}
    </GuillocheWaves>
  );
}

export default GuillocheBackground;

export const GUILLOCHE_VIEWBOX = {
  width: 1600,
  height: 1000,
} as const;

export const GUILLOCHE_STROKE_WIDTH = 0.45;

// Draw beyond the viewBox so preserveAspectRatio="none" remains edge-to-edge.
// The overscan also hides line ends while the animated layer bobs vertically.
export const GUILLOCHE_X_FROM = -120;
export const GUILLOCHE_X_TO = 1720;
const X_FROM = GUILLOCHE_X_FROM;
const X_TO = GUILLOCHE_X_TO;
const Y_FROM = -120;
const Y_TO = 1120;
/**
 * The secondary harmonic is deliberately undersampled. Its aliasing creates
 * the approved engraved grain, so changing this is a visual design change.
 */
export const GUILLOCHE_SAMPLE_STEP = 30;
const SAMPLE_STEP = GUILLOCHE_SAMPLE_STEP;

const WAVELENGTH = 300;
const HARMONIC_RATIO = 0.38;
const HARMONIC_GAIN = 0.4;
const ENVELOPE_WAVELENGTH = 520;
const ENVELOPE_FLOOR = 0.34;
const ENVELOPE_RANGE = 0.66;
const PHASE_DRIFT = 0.09;
const AMPLITUDE_GAIN = 1.35;

/** One engraved line: its resting baseline, swell height and phase seed. */
export type GuillocheLine = {
  readonly baseY: number;
  readonly amplitude: number;
  readonly phase: number;
};

/**
 * Per-component phase offsets (radians) applied on top of a line's seed.
 * All zero reproduces the static engraving exactly.
 */
export type GuillocheShift = {
  readonly primary: number;
  readonly harmonic: number;
  readonly envelope: number;
};

const NO_SHIFT: GuillocheShift = { primary: 0, harmonic: 0, envelope: 0 };

/** Wavelengths (viewBox units per radian) used to turn speeds into phase. */
export const GUILLOCHE_WAVELENGTHS = {
  primary: WAVELENGTH,
  harmonic: WAVELENGTH * HARMONIC_RATIO,
  envelope: ENVELOPE_WAVELENGTH,
} as const;

/** Height of a line at x. Shared by the static SVG and the animated canvas. */
export function guillocheY(
  x: number,
  line: GuillocheLine,
  shift: GuillocheShift = NO_SHIFT,
): number {
  const { baseY, amplitude, phase } = line;
  const envelope =
    ENVELOPE_FLOOR +
    ENVELOPE_RANGE *
      Math.sin(x / ENVELOPE_WAVELENGTH + phase * 1.6 + shift.envelope);
  const scaledAmplitude = amplitude * envelope;

  return (
    baseY +
    scaledAmplitude * Math.sin(x / WAVELENGTH + phase + shift.primary) +
    scaledAmplitude *
      HARMONIC_GAIN *
      Math.sin(
        x / (WAVELENGTH * HARMONIC_RATIO) + phase * 1.9 + shift.harmonic,
      )
  );
}

function linePath(line: GuillocheLine): string {
  let d = "";

  for (let x = X_FROM; x <= X_TO; x += SAMPLE_STEP) {
    const y = guillocheY(x, line);
    d += `${d ? "L" : "M"}${x} ${y.toFixed(1)}`;
  }

  return d;
}

function buildGuillocheLines(
  amplitude: number,
  density: number,
): readonly GuillocheLine[] {
  const lines: GuillocheLine[] = [];
  let index = 0;

  for (let y = Y_FROM; y < Y_TO; y += density) {
    lines.push({
      baseY: y,
      amplitude: amplitude * AMPLITUDE_GAIN,
      phase: index * PHASE_DRIFT,
    });
    index += 1;
  }

  return lines;
}

/** Line parameters for the animated layer (cheap, not cached). */
export function getGuillocheLines(
  amplitude: number,
  density: number,
): readonly GuillocheLine[] {
  return buildGuillocheLines(amplitude, density);
}

function buildGuillochePaths(
  amplitude: number,
  density: number,
): readonly string[] {
  return buildGuillocheLines(amplitude, density).map(linePath);
}

const pathCache = new Map<string, readonly string[]>();

/** Shared engraving geometry for the landing scene and generated OG raster. */
export function getGuillochePaths(
  amplitude: number,
  density: number,
): readonly string[] {
  const key = `${amplitude}:${density}`;
  let paths = pathCache.get(key);

  if (!paths) {
    paths = buildGuillochePaths(amplitude, density);
    pathCache.set(key, paths);
  }

  return paths;
}

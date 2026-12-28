// Single source of truth for landing copy and intro timing.
// The signature reveal values are intentionally unchanged.

export const landingConfig = {
  intro: {
    runOncePerSession: process.env.NEXT_PUBLIC_INTRO_ONCE === "true",
    drawMs: 2800,
    holdMs: 300,
    slideUpMs: 1100,
    slideUpEase: "power4.inOut",
  },
  hero: {
    /**
     * MATCHED PAIR. Do not edit one side alone.
     *
     * "What shipped, what scaled" also opens `profile.hero.guide` on /home, one
     * click away. The repetition is a deliberate callback: identical wording and
     * order, different ending (here the claim, there the specific punchline).
     * Casually rewording either side turns the device into apparent copy-paste.
     *
     * The last word is set in the pixel face as the odd-one-out accent.
     * "Exposed" reads both as film exposure and as exposing what failed, which
     * is the darkroom register the rest of the chrome already uses.
     */
    headline: [
      "What shipped, what scaled,",
      "what I'd build differently.",
      "Exposed",
    ],
    role: "Frontend Engineer",
    specialties: "React · Next.js · Design Systems · Performance",
    ctaLabel: "EXPLORE",
    ctaTarget: "/home",
  },
  /**
   * Water-like drift of the guilloché line field behind the hero.
   * Distances are in guilloché viewBox units (1600 wide = full hero width).
   * Reduced motion (system setting or the hero toggle) freezes it.
   */
  waves: {
    enabled: true,
    /** "ltr" travels left → right, "rtl" right → left. */
    direction: "ltr" as "ltr" | "rtl",
    /** Main swell speed, viewBox units per second. */
    speed: 100,
    /** Fine ripple speed relative to the swell. >1 reads as water. */
    harmonicSpeed: 1.6,
    /** How fast the tall/short envelope drifts, relative to the swell. */
    envelopeSpeed: 0.45,
    /** Gentle vertical bob per line, viewBox units. 0 disables. */
    bobAmplitude: 3,
    /** Seconds for one full bob. */
    bobPeriod: 5,
    /** Frame cap. Lower saves battery. */
    maxFps: 60,
  },
} as const;

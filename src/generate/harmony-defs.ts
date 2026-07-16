import type { HarmonyId, Oklch } from "./types.js";
import { normH, oklchToHex } from "./color-utils.js";

/**
 * Hue offset (degrees) applied to the base seed to get this option's primary accent.
 * Ensures each of the 7 options has a distinct accent color instead of sharing one.
 */
export const HARMONY_ACCENT_HUE_OFFSET: Record<HarmonyId, number> = {
  monochromatic: 0,
  analogous: 38,
  complementary: 180,
  split_complementary: 150,
  triadic: 120,
  tetradic: 90,
  achromatic: 22, // slight shift so not identical to monochromatic
};

/** Per-harmony accent chroma multiplier — muted harmonies stay professional; vivid ones pop. */
export const HARMONY_ACCENT_CHROMA_SCALE: Record<HarmonyId, number> = {
  monochromatic: 0.75,
  analogous: 0.92,
  complementary: 1.25,
  split_complementary: 1.08,
  triadic: 1.3,
  tetradic: 1.35,
  achromatic: 0.6,
};

const VIVID_HARMONIES = new Set<HarmonyId>([
  "complementary",
  "triadic",
  "tetradic",
]);
const MUTED_HARMONIES = new Set<HarmonyId>(["monochromatic", "achromatic"]);

/** Applies harmony-specific saturation while keeping a mix of muted and vivid options. */
export function applyHarmonyAccentChroma(
  base: Oklch,
  harmonyId: HarmonyId
): Oklch {
  const scale = HARMONY_ACCENT_CHROMA_SCALE[harmonyId] ?? 1;
  let c = base.c * scale;

  if (VIVID_HARMONIES.has(harmonyId) && base.c < 0.08) {
    c = Math.max(c, 0.12);
  }
  if (MUTED_HARMONIES.has(harmonyId)) {
    c = Math.min(c, Math.max(0.03, base.c * 0.9));
  }

  return {
    ...base,
    c: Math.min(0.35, Math.max(0.03, c)),
  };
}

/** Color harmony definitions: accentMuted required; accent2/accent3 only for triadic/tetradic. */
export const HARMONY_DEFS: Record<
  HarmonyId,
  {
    reason: string;
    accentMuted: (o: Oklch) => string;
    accent2?: (o: Oklch) => string;
    accent3?: (o: Oklch) => string;
  }
> = {
  monochromatic: {
    reason:
      "Monochromatic: single hue, lightness and saturation only. Sophisticated, minimalist, calming. Fits Innocent, Sage.",
    accentMuted: (o) =>
      oklchToHex({
        mode: "oklch",
        l: Math.max(0.15, o.l - 0.12),
        c: o.c * 0.7,
        h: o.h,
      }),
  },
  analogous: {
    reason:
      "Analogous: neighboring colors on the wheel. Calm, gentle, natural. Fits Caregiver, Explorer, Lover.",
    accentMuted: (o) =>
      oklchToHex({
        mode: "oklch",
        l: o.l,
        c: Math.min(0.2, o.c * 0.85),
        h: normH(o.h + 35),
      }),
  },
  complementary: {
    reason:
      "Complementary: opposite colors, high contrast and drama. Energetic, intense. Fits Hero, Outlaw, Jester.",
    accentMuted: (o) =>
      oklchToHex({
        mode: "oklch",
        l: o.l,
        c: Math.min(0.25, o.c * 0.9),
        h: normH(o.h + 180),
      }),
  },
  split_complementary: {
    reason:
      "Split-complementary: base plus neighbors of opposite. Balanced, dynamic. Fits Creator, Magician.",
    accentMuted: (o) =>
      oklchToHex({
        mode: "oklch",
        l: o.l,
        c: Math.min(0.22, o.c * 0.85),
        h: normH(o.h + 150),
      }),
  },
  triadic: {
    reason:
      "Triadic: three evenly spaced hues. Vibrant, balanced, playful. Fits Ruler, Creator, Jester.",
    accentMuted: (o) =>
      oklchToHex({
        mode: "oklch",
        l: o.l,
        c: Math.min(0.2, o.c * 0.9),
        h: normH(o.h + 120),
      }),
    accent2: (o) =>
      oklchToHex({
        mode: "oklch",
        l: o.l,
        c: Math.min(0.2, o.c * 0.85),
        h: normH(o.h + 240),
      }),
  },
  tetradic: {
    reason:
      "Tetradic: four colors in a square on the wheel. Bold, varied, modern. Fits Jester, Explorer.",
    accentMuted: (o) =>
      oklchToHex({
        mode: "oklch",
        l: o.l,
        c: Math.min(0.2, o.c * 0.85),
        h: normH(o.h + 90),
      }),
    accent2: (o) =>
      oklchToHex({
        mode: "oklch",
        l: o.l,
        c: Math.min(0.2, o.c * 0.8),
        h: normH(o.h + 180),
      }),
    accent3: (o) =>
      oklchToHex({
        mode: "oklch",
        l: o.l,
        c: Math.min(0.2, o.c * 0.85),
        h: normH(o.h + 270),
      }),
  },
  achromatic: {
    reason:
      "Achromatic: neutrals with a single accent. Formal, modern, moody. Fits Sage, Outlaw.",
    accentMuted: (o) => oklchToHex({ mode: "oklch", l: 0.55, c: 0.02, h: o.h }),
  },
};

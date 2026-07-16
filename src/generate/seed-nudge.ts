import type { Oklch } from "./types.js";
import { toOklch, oklchToHex, normH } from "./color-utils.js";

/** Allowed seed nudges for LLM-driven variations and optional global bias. */
export const SEED_NUDGES = [
  "warmer",
  "cooler",
  "bolder",
  "muted",
  "lighter",
  "darker",
] as const;
export type SeedNudge = (typeof SEED_NUDGES)[number];

/** Candidate exploration nudges — balanced mix of vivid and refined directions. */
export const EXPLORATION_SEED_NUDGES = [
  "bolder",
  "muted",
  "warmer",
  "cooler",
  "lighter",
  "darker",
] as const satisfies readonly SeedNudge[];

/**
 * Applies a seed nudge to an OKLCH color (shifts hue, chroma, or lightness).
 * Used for LLM-suggested variations and optional global main-palette bias.
 */
export function applySeedNudge(o: Oklch, nudge: SeedNudge): Oklch {
  switch (nudge) {
    case "warmer":
      return { ...o, h: normH(o.h - 25) };
    case "cooler":
      return { ...o, h: normH(o.h + 25) };
    case "bolder":
      return { ...o, c: Math.min(0.35, o.c * 1.4) };
    case "muted":
      return { ...o, c: Math.max(0.04, o.c * 0.6) };
    case "lighter":
      return { ...o, l: Math.min(0.92, o.l + 0.12) };
    case "darker":
      return { ...o, l: Math.max(0.15, o.l - 0.12) };
    default:
      return o;
  }
}

/**
 * Applies a seed nudge to an accent given as hex. Returns the new hex.
 * Used when the LLM suggests improvements for the 2 best palettes.
 */
export function applySeedNudgeToHex(hex: string, nudge: SeedNudge): string {
  const o = toOklch(hex);
  if (!o) return hex;
  return oklchToHex(applySeedNudge(o, nudge));
}

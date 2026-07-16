import type { Oklch } from "./types.js";
/** Allowed seed nudges for LLM-driven variations and optional global bias. */
export declare const SEED_NUDGES: readonly ["warmer", "cooler", "bolder", "muted", "lighter", "darker"];
export type SeedNudge = (typeof SEED_NUDGES)[number];
/** Candidate exploration nudges — balanced mix of vivid and refined directions. */
export declare const EXPLORATION_SEED_NUDGES: readonly ["bolder", "muted", "warmer", "cooler", "lighter", "darker"];
/**
 * Applies a seed nudge to an OKLCH color (shifts hue, chroma, or lightness).
 * Used for LLM-suggested variations and optional global main-palette bias.
 */
export declare function applySeedNudge(o: Oklch, nudge: SeedNudge): Oklch;
/**
 * Applies a seed nudge to an accent given as hex. Returns the new hex.
 * Used when the LLM suggests improvements for the 2 best palettes.
 */
export declare function applySeedNudgeToHex(hex: string, nudge: SeedNudge): string;

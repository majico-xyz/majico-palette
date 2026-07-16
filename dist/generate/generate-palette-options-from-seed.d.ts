import { type PaletteOption } from "./types.js";
/**
 * Generates up to 8 palette options from a single seed hex (one per harmony).
 * Used when the LLM suggests brand colors; all harmonies are applied to that seed.
 */
export declare function generatePaletteOptionsFromSeed(seedHex: string, limit?: number, harmonyStart?: number): PaletteOption[];

import type { HarmonyId, PaletteTokens, ThemeTokens } from "./types.js";
/**
 * Builds light/dark palette from a single accent hex (no harmony-specific muted).
 * Used for improved palettes after LLM suggests a nudge.
 */
export declare function buildPaletteFromAccent(accentHex: string): PaletteTokens;
/**
 * Infers which harmony shape a theme has from its token keys (2, 3, or 4 accent colors).
 * Used when refining a chosen option so the suggested variation keeps the same structure.
 */
export declare function inferHarmonyFromTokens(tokens: ThemeTokens): HarmonyId;
/**
 * Builds a full palette from one accent hex using a specific harmony, so triadic
 * gets accent2 and tetradic gets accent2 + accent3. Use when refining a chosen
 * option so the suggested variation keeps the same number of colors (full harmony).
 */
export declare function buildPaletteFromAccentWithHarmony(accentHex: string, harmonyId: HarmonyId): PaletteTokens;

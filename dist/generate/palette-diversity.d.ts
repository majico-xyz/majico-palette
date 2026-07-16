import type { HarmonyId } from "./types.js";
import { MIN_BRAND_ACCENT_CHROMA } from "./color-utils.js";
import type { PaletteTokens } from "./types.js";
export { MIN_BRAND_ACCENT_CHROMA };
/** Minimum hue separation (degrees) between accent colors to count as distinct. */
export declare const MIN_ACCENT_HUE_SEPARATION = 25;
export declare function accentHue(hex: string | undefined): number | null;
export declare function accentChroma(hex: string | undefined): number | null;
/** Counts accents at or above the minimum brand chroma threshold. */
export declare function countColorfulAccents(accents: Array<string | undefined>, minChroma?: number): number;
/** Counts accents below the vivid threshold (professional/muted options). */
export declare function countMutedAccents(accents: Array<string | undefined>, maxChroma?: number): number;
/** True when the set includes both muted and more vivid accent options. */
export declare function hasSaturationVariety(accents: Array<string | undefined>, minColorful?: number, minMuted?: number): boolean;
/** Smallest angular distance between two hues on the color wheel (0–180). */
export declare function hueSeparation(a: number, b: number): number;
export declare function countDistinctAccentHues(accents: Array<string | undefined>, minSeparation?: number): number;
export declare function countDistinctHarmonyIds(harmonyIds: Array<HarmonyId | undefined>): number;
export type PaletteWithHarmony = {
    palette: PaletteTokens;
    harmonyId?: HarmonyId;
};
export declare function paletteAccentKey(palette: PaletteTokens): string;
/**
 * Picks up to maxCount palettes, prioritizing one candidate per harmony type
 * before filling with remaining distinct accent pairs.
 */
export declare function selectDiversePalettes<T extends PaletteWithHarmony>(candidates: T[], maxCount: number): T[];
/** Rotates harmony IDs so each run/seed combo explores different harmony slices. */
export declare function rotatedHarmonyIds(limit: number, startIndex?: number): HarmonyId[];
/**
 * Ensures the two graded picks differ in hue and/or saturation so users see
 * contrasting AI suggestions instead of two near-identical muted schemes.
 * Returns 0-based palette indices.
 */
export declare function pickDiverseBestPair(palettes: Array<{
    palette: PaletteTokens;
}>, gradedIndices: [number, number], options?: {
    minHueSeparation?: number;
}): [number, number];

/**
 * Deterministic palette from archetype seed (culori).
 */
import type { PaletteTokens } from "./types.js";
/**
 * Generate palette for a project. Deterministic from primary (and optional secondary) archetype.
 * Free tier: one palette set, 0 rerolls.
 */
export declare function generatePaletteForProfile(profile: {
    primaryArchetype: string | null;
    secondaryArchetype: string | null;
    archetypeBalance: number;
}): PaletteTokens;

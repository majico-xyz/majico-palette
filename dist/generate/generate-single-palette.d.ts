import { type HarmonyId, type PaletteTokens } from "./types.js";
import { type SeedNudge } from "./seed-nudge.js";
/**
 * Generates a single palette for LLM-driven variations. Applies optional seed nudge
 * and uses the given harmony (or primary's first harmony). Caller attaches the reason.
 */
export declare function generateSinglePalette(profile: {
    primaryArchetype: string | null;
    secondaryArchetype: string | null;
    archetypeBalance: number;
}, options: {
    seedNudge?: SeedNudge | null;
    harmonyId?: HarmonyId | null;
}): PaletteTokens;

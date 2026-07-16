import { type PaletteOption } from "./types.js";
/**
 * Returns 5–7 palette options: only harmonies relevant to the project's archetype(s),
 * ordered by relevance (primary first, then secondary). When both primary and secondary
 * archetypes exist, adds 1–2 experimental "mixed harmony" options. Optional globalSeedNudge
 * (from LLM) biases the base seed for all main palettes.
 */
export declare function generatePaletteOptions(profile: {
    primaryArchetype: string | null;
    secondaryArchetype: string | null;
    archetypeBalance: number;
    /** Optional nudge from LLM to bias the main set (e.g. "warmer"). */
    globalSeedNudge?: string | null;
}): PaletteOption[];

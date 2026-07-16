import type { ArchetypeId } from "@majico-xyz/data";
/** Harmony IDs used in mapping and API. */
export declare const HARMONY_IDS: readonly ["monochromatic", "analogous", "complementary", "split_complementary", "triadic", "tetradic", "achromatic"];
export type HarmonyId = (typeof HARMONY_IDS)[number];
/** Which harmonies fit each archetype (from brand color theory mapping). Every archetype has at least two. */
export declare const ARCHETYPE_HARMONIES: Record<ArchetypeId, readonly HarmonyId[]>;
export interface ThemeTokens {
    bg: string;
    bgMuted: string;
    text: string;
    textMuted: string;
    accent: string;
    accentOn: string;
    accentMuted: string;
    /** Third harmony color (e.g. triadic). Present only when harmony has 3+ colors. */
    accent2?: string;
    /** Fourth harmony color (e.g. tetradic). Present only when harmony has 4 colors. */
    accent3?: string;
    border: string;
}
export interface PaletteTokens {
    light: ThemeTokens;
    dark: ThemeTokens;
}
export interface PaletteOption {
    palette: PaletteTokens;
    reason: string;
    /** Harmony rule used to derive accent colors for this option. */
    harmonyId?: HarmonyId;
    /** When present, marks an experimental mix of two harmonies/archetypes. */
    mixed?: boolean;
}
export type Oklch = {
    mode: "oklch";
    l: number;
    c: number;
    h: number;
};

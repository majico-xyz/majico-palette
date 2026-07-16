import type { ArchetypeId } from "@majico-xyz/data";

/** Harmony IDs used in mapping and API. */
export const HARMONY_IDS = [
  "monochromatic",
  "analogous",
  "complementary",
  "split_complementary",
  "triadic",
  "tetradic",
  "achromatic",
] as const;

export type HarmonyId = (typeof HARMONY_IDS)[number];

/** Which harmonies fit each archetype (from brand color theory mapping). Every archetype has at least two. */
export const ARCHETYPE_HARMONIES: Record<ArchetypeId, readonly HarmonyId[]> = {
  innocent: ["monochromatic", "analogous"],
  sage: ["monochromatic", "achromatic"],
  explorer: ["analogous", "tetradic"],
  outlaw: ["complementary", "achromatic"],
  magician: ["split_complementary", "triadic"],
  hero: ["complementary", "triadic"],
  lover: ["analogous", "monochromatic"],
  jester: ["complementary", "triadic", "tetradic"],
  everyman: ["analogous", "triadic"],
  caregiver: ["analogous", "monochromatic"],
  ruler: ["triadic", "complementary"],
  creator: ["split_complementary", "triadic"],
};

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

export type Oklch = { mode: "oklch"; l: number; c: number; h: number };

import { ARCHETYPE_SEED_HEX } from "@majico-xyz/data";
import { HARMONY_IDS, type HarmonyId, type PaletteOption } from "./types.js";
import { rotatedHarmonyIds } from "./palette-diversity.js";
import {
  toOklch,
  oklchToHex,
  normH,
  buildTheme,
  getAccent2Accent3,
  normalizeSeedOklch,
} from "./color-utils.js";
import {
  HARMONY_DEFS,
  HARMONY_ACCENT_HUE_OFFSET,
  applyHarmonyAccentChroma,
} from "./harmony-defs.js";

/**
 * Generates up to 8 palette options from a single seed hex (one per harmony).
 * Used when the LLM suggests brand colors; all harmonies are applied to that seed.
 */
export function generatePaletteOptionsFromSeed(
  seedHex: string,
  limit: number = 8,
  harmonyStart: number = 0
): PaletteOption[] {
  const parsed = toOklch(seedHex);
  if (!parsed) {
    const hex = ARCHETYPE_SEED_HEX.everyman;
    const fallback: PaletteOption = {
      palette: { light: buildTheme(true, hex), dark: buildTheme(false, hex) },
      reason: "Neutral palette.",
    };
    return Array.from(
      { length: Math.min(limit, HARMONY_IDS.length) },
      () => fallback
    );
  }

  const baseOklch = normalizeSeedOklch(parsed);
  const options: PaletteOption[] = [];
  const harmonyIds: HarmonyId[] = rotatedHarmonyIds(limit, harmonyStart);
  for (const id of harmonyIds) {
    const def = HARMONY_DEFS[id];
    const offset = HARMONY_ACCENT_HUE_OFFSET[id] ?? 0;
    if (!def) continue;
    const accentOklch = applyHarmonyAccentChroma(
      { ...baseOklch, h: normH(baseOklch.h + offset) },
      id
    );
    const accentHex = oklchToHex(accentOklch);
    const accentMutedHex = def.accentMuted(accentOklch);
    const { accent2Hex, accent3Hex } = getAccent2Accent3(def, accentOklch);
    options.push({
      palette: {
        light: buildTheme(
          true,
          accentHex,
          accentMutedHex,
          accent2Hex,
          accent3Hex
        ),
        dark: buildTheme(
          false,
          accentHex,
          accentMutedHex,
          accent2Hex,
          accent3Hex
        ),
      },
      reason: def.reason,
      harmonyId: id,
    });
  }
  return options;
}

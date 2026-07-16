import type { HarmonyId, PaletteTokens, ThemeTokens } from "./types.js";
import {
  toOklch,
  buildTheme,
  getAccent2Accent3,
  normH,
  normalizeSeedOklch,
  oklchToHex,
} from "./color-utils.js";
import { HARMONY_DEFS, applyHarmonyAccentChroma } from "./harmony-defs.js";

/**
 * Builds light/dark palette from a single accent hex (no harmony-specific muted).
 * Used for improved palettes after LLM suggests a nudge.
 */
export function buildPaletteFromAccent(accentHex: string): PaletteTokens {
  return {
    light: buildTheme(true, accentHex),
    dark: buildTheme(false, accentHex),
  };
}

/**
 * Infers which harmony shape a theme has from its token keys (2, 3, or 4 accent colors).
 * Used when refining a chosen option so the suggested variation keeps the same structure.
 */
export function inferHarmonyFromTokens(tokens: ThemeTokens): HarmonyId {
  if (
    tokens.accent3 != null &&
    /^#?[0-9a-fA-F]{6}$/.test(String(tokens.accent3))
  )
    return "tetradic";
  if (
    tokens.accent2 != null &&
    /^#?[0-9a-fA-F]{6}$/.test(String(tokens.accent2))
  )
    return "triadic";

  const accent = toOklch(tokens.accent);
  const muted = toOklch(tokens.accentMuted);
  if (!accent || !muted) return "analogous";

  if (muted.c < 0.05) return "achromatic";

  const hueDiff = hueDelta(accent.h, muted.h);
  if (hueDiff < 15) return "monochromatic";
  if (hueDiff >= 165 && hueDiff <= 195) return "complementary";
  if (hueDiff >= 140 && hueDiff <= 165) return "split_complementary";
  if (hueDiff >= 105 && hueDiff <= 135) return "triadic";
  if (hueDiff >= 75 && hueDiff <= 105) return "tetradic";
  if (hueDiff >= 25 && hueDiff <= 50) return "analogous";
  return "analogous";
}

function hueDelta(a: number, b: number): number {
  const diff = Math.abs(normH(a) - normH(b));
  return Math.min(diff, 360 - diff);
}

/**
 * Builds a full palette from one accent hex using a specific harmony, so triadic
 * gets accent2 and tetradic gets accent2 + accent3. Use when refining a chosen
 * option so the suggested variation keeps the same number of colors (full harmony).
 */
export function buildPaletteFromAccentWithHarmony(
  accentHex: string,
  harmonyId: HarmonyId
): PaletteTokens {
  const parsed = toOklch(accentHex);
  if (!parsed) {
    return buildPaletteFromAccent(accentHex);
  }
  const baseOklch = applyHarmonyAccentChroma(
    normalizeSeedOklch(parsed),
    harmonyId
  );
  const accentHexResolved = oklchToHex(baseOklch);
  const def = HARMONY_DEFS[harmonyId];
  if (!def) {
    return buildPaletteFromAccent(accentHex);
  }
  const accentMutedHex = def.accentMuted(baseOklch);
  const { accent2Hex, accent3Hex } = getAccent2Accent3(def, baseOklch);
  return {
    light: buildTheme(
      true,
      accentHexResolved,
      accentMutedHex,
      accent2Hex,
      accent3Hex
    ),
    dark: buildTheme(
      false,
      accentHexResolved,
      accentMutedHex,
      accent2Hex,
      accent3Hex
    ),
  };
}

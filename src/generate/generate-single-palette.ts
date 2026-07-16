import type { ArchetypeId } from "@majico-xyz/data";
import { ARCHETYPE_SEED_HEX } from "@majico-xyz/data";
import {
  HARMONY_IDS,
  ARCHETYPE_HARMONIES,
  type HarmonyId,
  type PaletteTokens,
} from "./types.js";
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
import { SEED_NUDGES, applySeedNudge, type SeedNudge } from "./seed-nudge.js";

/**
 * Generates a single palette for LLM-driven variations. Applies optional seed nudge
 * and uses the given harmony (or primary's first harmony). Caller attaches the reason.
 */
export function generateSinglePalette(
  profile: {
    primaryArchetype: string | null;
    secondaryArchetype: string | null;
    archetypeBalance: number;
  },
  options: { seedNudge?: SeedNudge | null; harmonyId?: HarmonyId | null }
): PaletteTokens {
  const primary = (profile.primaryArchetype || "everyman") as ArchetypeId;
  const secondary = profile.secondaryArchetype as ArchetypeId | null;
  const balance =
    typeof profile.archetypeBalance === "number"
      ? profile.archetypeBalance
      : 0.5;

  const seedPrimary =
    ARCHETYPE_SEED_HEX[primary] ?? ARCHETYPE_SEED_HEX.everyman;
  const seedSecondary =
    secondary && ARCHETYPE_SEED_HEX[secondary]
      ? ARCHETYPE_SEED_HEX[secondary]
      : seedPrimary;

  let baseOklch = toOklch(seedPrimary);
  if (!baseOklch) {
    const hex = ARCHETYPE_SEED_HEX.everyman;
    return { light: buildTheme(true, hex), dark: buildTheme(false, hex) };
  }

  if (secondary && seedSecondary !== seedPrimary) {
    const oSecondary = toOklch(seedSecondary);
    if (oSecondary) {
      baseOklch = {
        mode: "oklch",
        l: baseOklch.l * (1 - balance) + oSecondary.l * balance,
        c: baseOklch.c * (1 - balance) + oSecondary.c * balance,
        h: baseOklch.h * (1 - balance) + oSecondary.h * balance,
      };
    }
  }

  if (options.seedNudge && SEED_NUDGES.includes(options.seedNudge)) {
    baseOklch = applySeedNudge(baseOklch, options.seedNudge);
  }
  baseOklch = normalizeSeedOklch(baseOklch);

  const requestedHarmony = options.harmonyId as HarmonyId | undefined;
  const harmonyId: HarmonyId =
    requestedHarmony &&
    HARMONY_IDS.includes(requestedHarmony) &&
    HARMONY_DEFS[requestedHarmony]
      ? requestedHarmony
      : ((ARCHETYPE_HARMONIES[primary][0] ?? "analogous") as HarmonyId);
  const def = HARMONY_DEFS[harmonyId];
  if (!def) {
    const hex = oklchToHex(baseOklch);
    return { light: buildTheme(true, hex), dark: buildTheme(false, hex) };
  }

  const offset = HARMONY_ACCENT_HUE_OFFSET[harmonyId] ?? 0;
  const accentOklch = applyHarmonyAccentChroma(
    { ...baseOklch, h: normH(baseOklch.h + offset) },
    harmonyId
  );
  const accentHex = oklchToHex(accentOklch);
  const accentMutedHex = def.accentMuted(accentOklch);
  const { accent2Hex, accent3Hex } = getAccent2Accent3(def, accentOklch);
  return {
    light: buildTheme(true, accentHex, accentMutedHex, accent2Hex, accent3Hex),
    dark: buildTheme(false, accentHex, accentMutedHex, accent2Hex, accent3Hex),
  };
}

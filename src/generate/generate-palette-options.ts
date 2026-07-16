import type { ArchetypeId } from "@majico-xyz/data";
import { ARCHETYPE_SEED_HEX } from "@majico-xyz/data";
import {
  HARMONY_IDS,
  ARCHETYPE_HARMONIES,
  type HarmonyId,
  type PaletteOption,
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
 * Returns harmony IDs relevant to the given archetype(s), ordered: primary's first,
 * then secondary's (if any), then any remaining from the full set.
 */
function getRelevantHarmonyIds(
  primary: ArchetypeId,
  secondary: ArchetypeId | null
): HarmonyId[] {
  const fromPrimary = [...(ARCHETYPE_HARMONIES[primary] ?? [])];
  const fromSecondary = secondary
    ? [...(ARCHETYPE_HARMONIES[secondary] ?? [])]
    : [];
  const seen = new Set<HarmonyId>(fromPrimary);
  for (const id of fromSecondary) {
    if (!seen.has(id)) {
      fromPrimary.push(id);
      seen.add(id);
    }
  }
  for (const id of HARMONY_IDS) {
    if (!seen.has(id)) {
      fromPrimary.push(id);
      seen.add(id);
    }
  }
  return fromPrimary;
}

/**
 * Returns 5–7 palette options: only harmonies relevant to the project's archetype(s),
 * ordered by relevance (primary first, then secondary). When both primary and secondary
 * archetypes exist, adds 1–2 experimental "mixed harmony" options. Optional globalSeedNudge
 * (from LLM) biases the base seed for all main palettes.
 */
export function generatePaletteOptions(profile: {
  primaryArchetype: string | null;
  secondaryArchetype: string | null;
  archetypeBalance: number;
  /** Optional nudge from LLM to bias the main set (e.g. "warmer"). */
  globalSeedNudge?: string | null;
}): PaletteOption[] {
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

  const oPrimary = toOklch(seedPrimary);
  if (!oPrimary) {
    const hex = ARCHETYPE_SEED_HEX.everyman;
    const fallback: PaletteOption = {
      palette: { light: buildTheme(true, hex), dark: buildTheme(false, hex) },
      reason: "Neutral palette with a balanced accent.",
    };
    return [fallback, fallback, fallback, fallback, fallback];
  }

  const relevantIds = getRelevantHarmonyIds(primary, secondary);
  const oSecondary =
    secondary && seedSecondary !== seedPrimary ? toOklch(seedSecondary) : null;

  let baseOklch = oPrimary;
  if (oSecondary) {
    baseOklch = {
      mode: "oklch",
      l: oPrimary.l * (1 - balance) + oSecondary.l * balance,
      c: oPrimary.c * (1 - balance) + oSecondary.c * balance,
      h: oPrimary.h * (1 - balance) + oSecondary.h * balance,
    };
  }
  if (
    profile.globalSeedNudge &&
    SEED_NUDGES.includes(profile.globalSeedNudge as SeedNudge)
  ) {
    baseOklch = applySeedNudge(baseOklch, profile.globalSeedNudge as SeedNudge);
  }
  baseOklch = normalizeSeedOklch(baseOklch);

  const options: PaletteOption[] = [];

  for (const id of relevantIds) {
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

  if (oSecondary && options.length > 0) {
    const primaryHarmonies = ARCHETYPE_HARMONIES[primary] ?? [];
    const secondaryHarmonies = ARCHETYPE_HARMONIES[secondary!] ?? [];
    const harmA = primaryHarmonies[0] ?? "analogous";
    const harmB = secondaryHarmonies[0] ?? "complementary";
    if (harmA !== harmB) {
      const defA = HARMONY_DEFS[harmA];
      const defB = HARMONY_DEFS[harmB];
      if (defA && defB) {
        options.push({
          palette: {
            light: buildTheme(
              true,
              oklchToHex(oPrimary),
              defB.accentMuted(oSecondary)
            ),
            dark: buildTheme(
              false,
              oklchToHex(oPrimary),
              defB.accentMuted(oSecondary)
            ),
          },
          reason: `Experimental: primary archetype color with secondary's ${harmB.replace("_", " ")} accent. Bold mix of both personalities.`,
          mixed: true,
        });
        options.push({
          palette: {
            light: buildTheme(
              true,
              oklchToHex(oSecondary),
              defA.accentMuted(oPrimary)
            ),
            dark: buildTheme(
              false,
              oklchToHex(oSecondary),
              defA.accentMuted(oPrimary)
            ),
          },
          reason: `Experimental: secondary archetype color with primary's ${harmA.replace("_", " ")} accent. Unexpected balance.`,
          mixed: true,
        });
      }
    } else {
      const otherHarm = HARMONY_IDS.find((h) => h !== harmA);
      if (otherHarm && HARMONY_DEFS[otherHarm]) {
        options.push({
          palette: {
            light: buildTheme(
              true,
              oklchToHex(oPrimary),
              HARMONY_DEFS[otherHarm].accentMuted(oSecondary)
            ),
            dark: buildTheme(
              false,
              oklchToHex(oPrimary),
              HARMONY_DEFS[otherHarm].accentMuted(oSecondary)
            ),
          },
          reason: `Experimental: primary + secondary colors with ${otherHarm.replace("_", " ")}. Mixed harmony.`,
          mixed: true,
        });
      }
    }
  }

  return options;
}

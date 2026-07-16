import type { HarmonyId } from "./types.js";
import { HARMONY_IDS } from "./types.js";
import { toOklch, normH, MIN_BRAND_ACCENT_CHROMA } from "./color-utils.js";
import type { PaletteTokens } from "./types.js";

export { MIN_BRAND_ACCENT_CHROMA };

/** Minimum hue separation (degrees) between accent colors to count as distinct. */
export const MIN_ACCENT_HUE_SEPARATION = 25;

export function accentHue(hex: string | undefined): number | null {
  if (!hex) return null;
  const o = toOklch(hex);
  return o ? normH(o.h) : null;
}

export function accentChroma(hex: string | undefined): number | null {
  if (!hex) return null;
  const o = toOklch(hex);
  return o ? o.c : null;
}

/** Counts accents at or above the minimum brand chroma threshold. */
export function countColorfulAccents(
  accents: Array<string | undefined>,
  minChroma: number = MIN_BRAND_ACCENT_CHROMA
): number {
  return accents.filter((hex) => (accentChroma(hex) ?? 0) >= minChroma).length;
}

/** Counts accents below the vivid threshold (professional/muted options). */
export function countMutedAccents(
  accents: Array<string | undefined>,
  maxChroma: number = 0.08
): number {
  return accents.filter((hex) => {
    const c = accentChroma(hex);
    return c != null && c < maxChroma;
  }).length;
}

/** True when the set includes both muted and more vivid accent options. */
export function hasSaturationVariety(
  accents: Array<string | undefined>,
  minColorful: number = 2,
  minMuted: number = 1
): boolean {
  return (
    countColorfulAccents(accents) >= minColorful &&
    countMutedAccents(accents) >= minMuted
  );
}

/** Smallest angular distance between two hues on the color wheel (0–180). */
export function hueSeparation(a: number, b: number): number {
  const diff = Math.abs(normH(a) - normH(b));
  return Math.min(diff, 360 - diff);
}

export function countDistinctAccentHues(
  accents: Array<string | undefined>,
  minSeparation: number = MIN_ACCENT_HUE_SEPARATION
): number {
  const hues = accents.map(accentHue).filter((h): h is number => h != null);
  const distinct: number[] = [];
  for (const hue of hues) {
    if (distinct.every((d) => hueSeparation(d, hue) >= minSeparation)) {
      distinct.push(hue);
    }
  }
  return distinct.length;
}

export function countDistinctHarmonyIds(
  harmonyIds: Array<HarmonyId | undefined>
): number {
  return new Set(harmonyIds.filter(Boolean)).size;
}

export type PaletteWithHarmony = {
  palette: PaletteTokens;
  harmonyId?: HarmonyId;
};

export function paletteAccentKey(palette: PaletteTokens): string {
  const accent = (palette.light.accent ?? "").trim().toUpperCase();
  const accentMuted = (palette.light.accentMuted ?? "").trim().toUpperCase();
  return `${accent}|${accentMuted}`;
}

/**
 * Picks up to maxCount palettes, prioritizing one candidate per harmony type
 * before filling with remaining distinct accent pairs.
 */
export function selectDiversePalettes<T extends PaletteWithHarmony>(
  candidates: T[],
  maxCount: number
): T[] {
  const selected: T[] = [];
  const usedKeys = new Set<string>();

  const tryPick = (candidate: T): boolean => {
    const key = paletteAccentKey(candidate.palette);
    if (usedKeys.has(key)) return false;
    usedKeys.add(key);
    selected.push(candidate);
    return true;
  };

  for (const harmonyId of HARMONY_IDS) {
    const match = candidates.find(
      (c) =>
        c.harmonyId === harmonyId && !usedKeys.has(paletteAccentKey(c.palette))
    );
    if (match) tryPick(match);
    if (selected.length >= maxCount) return selected;
  }

  for (const candidate of candidates) {
    if (selected.length >= maxCount) break;
    tryPick(candidate);
  }

  return selected;
}

/** Rotates harmony IDs so each run/seed combo explores different harmony slices. */
export function rotatedHarmonyIds(
  limit: number,
  startIndex: number = 0
): HarmonyId[] {
  const offset =
    ((startIndex % HARMONY_IDS.length) + HARMONY_IDS.length) %
    HARMONY_IDS.length;
  const rotated = [
    ...HARMONY_IDS.slice(offset),
    ...HARMONY_IDS.slice(0, offset),
  ];
  return rotated.slice(0, Math.min(limit, HARMONY_IDS.length));
}

/**
 * Ensures the two graded picks differ in hue and/or saturation so users see
 * contrasting AI suggestions instead of two near-identical muted schemes.
 * Returns 0-based palette indices.
 */
export function pickDiverseBestPair(
  palettes: Array<{ palette: PaletteTokens }>,
  gradedIndices: [number, number],
  options?: { minHueSeparation?: number }
): [number, number] {
  const minHue = options?.minHueSeparation ?? 45;
  const len = palettes.length;
  if (len < 2) return [0, 0];

  const clamp = (idx: number) => Math.max(0, Math.min(len - 1, idx));
  let first = clamp(gradedIndices[0] - 1);
  let second = clamp(gradedIndices[1] - 1);
  if (first === second) {
    second = first === 0 ? 1 : 0;
  }

  const accentAt = (idx: number) => palettes[idx]?.palette.light.accent;
  const hue1 = accentHue(accentAt(first));
  const hue2 = accentHue(accentAt(second));
  const c1 = accentChroma(accentAt(first)) ?? 0;
  const c2 = accentChroma(accentAt(second)) ?? 0;

  const huesTooClose =
    hue1 != null && hue2 != null && hueSeparation(hue1, hue2) < minHue;
  const bothMuted =
    c1 < MIN_BRAND_ACCENT_CHROMA && c2 < MIN_BRAND_ACCENT_CHROMA;
  const chromaTooSimilar =
    Math.abs(c1 - c2) < 0.035 && Math.max(c1, c2) < MIN_BRAND_ACCENT_CHROMA;

  if (!huesTooClose && !(bothMuted && chromaTooSimilar)) {
    return [first, second];
  }

  let bestAlt = second;
  let bestScore = -1;
  for (let i = 0; i < len; i++) {
    if (i === first) continue;
    const h = accentHue(accentAt(i));
    const c = accentChroma(accentAt(i)) ?? 0;
    const hueScore =
      hue1 != null && h != null ? hueSeparation(hue1, h) / 180 : 0;
    const chromaScore = Math.min(1, Math.abs(c - c1) / 0.25);
    const vividBonus = c >= MIN_BRAND_ACCENT_CHROMA ? 0.15 : 0;
    const score = hueScore * 0.55 + chromaScore * 0.3 + vividBonus;
    if (score > bestScore) {
      bestScore = score;
      bestAlt = i;
    }
  }
  return [first, bestAlt];
}

import { describe, expect, it } from "vitest";
import {
  accentHue,
  countDistinctAccentHues,
  countDistinctHarmonyIds,
  hueSeparation,
  rotatedHarmonyIds,
  selectDiversePalettes,
  pickDiverseBestPair,
} from "./palette-diversity.js";
import { HARMONY_IDS } from "./types.js";
import { generatePaletteOptionsFromSeed } from "./generate-palette-options-from-seed.js";
import { buildTheme } from "./color-utils.js";

const sampleLight = {
  bg: "#ffffff",
  bgMuted: "#f4f4f5",
  text: "#0a0a0a",
  textMuted: "#52525b",
  accent: "#603bff",
  accentOn: "#fafafa",
  accentMuted: "#dcd4f8",
  border: "#e4e4e7",
};

describe("palette-diversity", () => {
  it("hueSeparation wraps around the color wheel", () => {
    expect(hueSeparation(10, 350)).toBe(20);
    expect(hueSeparation(0, 180)).toBe(180);
  });

  it("rotatedHarmonyIds cycles through harmonies", () => {
    const first = rotatedHarmonyIds(3, 0);
    const shifted = rotatedHarmonyIds(3, 2);
    expect(first[0]).toBe(HARMONY_IDS[0]);
    expect(shifted[0]).toBe(HARMONY_IDS[2]);
    expect(new Set(first)).not.toEqual(new Set(shifted));
  });

  it("selectDiversePalettes prefers one entry per harmony type", () => {
    const candidates = HARMONY_IDS.map((harmonyId, idx) => ({
      harmonyId,
      palette: {
        light: {
          ...sampleLight,
          accent: `#${(idx + 1).toString(16).padStart(6, "0")}`,
          accentMuted: `#${(idx + 10).toString(16).padStart(6, "0")}`,
        },
        dark: sampleLight,
      },
    }));
    const selected = selectDiversePalettes(candidates, 5);
    expect(selected).toHaveLength(5);
    expect(countDistinctHarmonyIds(selected.map((s) => s.harmonyId))).toBe(5);
  });

  it("generatePaletteOptionsFromSeed produces distinct accent hues per harmony", () => {
    const opts = generatePaletteOptionsFromSeed("#603bff", HARMONY_IDS.length);
    expect(opts).toHaveLength(HARMONY_IDS.length);
    expect(countDistinctHarmonyIds(opts.map((o) => o.harmonyId))).toBe(
      HARMONY_IDS.length
    );
    const distinctHues = countDistinctAccentHues(
      opts.map((o) => o.palette.light.accent)
    );
    expect(distinctHues).toBeGreaterThanOrEqual(4);
  });

  it("rotated harmony start yields different harmony slices", () => {
    const sliceA = generatePaletteOptionsFromSeed("#603bff", 3, 0).map(
      (o) => o.harmonyId
    );
    const sliceB = generatePaletteOptionsFromSeed("#603bff", 3, 3).map(
      (o) => o.harmonyId
    );
    expect(sliceA).not.toEqual(sliceB);
  });

  it("pickDiverseBestPair swaps a second pick that is too similar", () => {
    const mk = (accent: string) => ({
      palette: {
        light: buildTheme(true, accent),
        dark: buildTheme(false, accent),
      },
    });
    const palettes = [
      mk("#64748b"),
      mk("#65758c"),
      mk("#dc2626"),
      mk("#603bff"),
    ];
    const [first, second] = pickDiverseBestPair(palettes, [1, 2]);
    expect(first).toBe(0);
    expect(second).not.toBe(0);
    const h0 = accentHue(palettes[first]!.palette.light.accent);
    const h1 = accentHue(palettes[second]!.palette.light.accent);
    if (h0 != null && h1 != null) {
      expect(hueSeparation(h0, h1)).toBeGreaterThanOrEqual(30);
    }
  });
});

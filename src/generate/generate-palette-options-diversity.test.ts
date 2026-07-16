import { describe, expect, it } from "vitest";
import {
  countDistinctAccentHues,
  countDistinctHarmonyIds,
  countColorfulAccents,
  countMutedAccents,
  hasSaturationVariety,
  accentChroma,
} from "./palette-diversity.js";
import { generatePaletteOptions } from "./generate-palette-options.js";
import { generateSinglePalette } from "./generate-single-palette.js";
import { generatePaletteOptionsFromSeed } from "./generate-palette-options-from-seed.js";
import { HARMONY_IDS } from "./types.js";

describe("palette option diversity", () => {
  it("generatePaletteOptions spans multiple harmony types for sage", () => {
    const opts = generatePaletteOptions({
      primaryArchetype: "sage",
      secondaryArchetype: null,
      archetypeBalance: 0.5,
    });
    expect(opts.length).toBeGreaterThanOrEqual(2);
    expect(
      countDistinctHarmonyIds(opts.map((o) => o.harmonyId))
    ).toBeGreaterThanOrEqual(2);
    expect(
      countDistinctAccentHues(opts.map((o) => o.palette.light.accent))
    ).toBeGreaterThanOrEqual(2);
  });

  it("generatePaletteOptions with secondary archetype adds mixed harmonies", () => {
    const opts = generatePaletteOptions({
      primaryArchetype: "sage",
      secondaryArchetype: "hero",
      archetypeBalance: 0.5,
    });
    const mixed = opts.filter((o) => o.mixed);
    expect(mixed.length).toBeGreaterThanOrEqual(1);
    expect(
      countDistinctHarmonyIds(opts.map((o) => o.harmonyId))
    ).toBeGreaterThanOrEqual(3);
  });

  it("generateSinglePalette applies harmony hue offset for complementary", () => {
    const mono = generateSinglePalette(
      {
        primaryArchetype: "sage",
        secondaryArchetype: null,
        archetypeBalance: 0.5,
      },
      { harmonyId: "monochromatic" }
    );
    const comp = generateSinglePalette(
      {
        primaryArchetype: "sage",
        secondaryArchetype: null,
        archetypeBalance: 0.5,
      },
      { harmonyId: "complementary" }
    );
    expect(mono.light.accent).not.toBe(comp.light.accent);
  });

  it("each harmony id produces a tagged option from seed", () => {
    for (const harmonyId of HARMONY_IDS) {
      const opts = generatePaletteOptions({
        primaryArchetype: "creator",
        secondaryArchetype: null,
        archetypeBalance: 0.5,
      });
      expect(opts.some((o) => o.harmonyId === harmonyId)).toBe(true);
    }
  });

  it("muted archetype seed yields hue spread and mixed saturation", () => {
    const accents = generatePaletteOptionsFromSeed(
      "#4A5568",
      HARMONY_IDS.length
    ).map((o) => o.palette.light.accent);
    expect(accents).toHaveLength(HARMONY_IDS.length);
    expect(countDistinctAccentHues(accents)).toBeGreaterThanOrEqual(4);
    expect(hasSaturationVariety(accents)).toBe(true);
  });

  it("everyman and outlaw seeds produce distinct hues, not identical grays", () => {
    for (const seed of ["#64748B", "#1A1A1A"]) {
      const accents = generatePaletteOptionsFromSeed(
        seed,
        HARMONY_IDS.length
      ).map((o) => o.palette.light.accent);
      expect(new Set(accents).size).toBeGreaterThanOrEqual(4);
      expect(countDistinctAccentHues(accents)).toBeGreaterThanOrEqual(4);
      expect(countMutedAccents(accents)).toBeGreaterThanOrEqual(1);
      expect(countColorfulAccents(accents)).toBeGreaterThanOrEqual(1);
      for (const accent of accents) {
        expect(accentChroma(accent)).not.toBeNull();
      }
    }
  });
});

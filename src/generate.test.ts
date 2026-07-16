import { describe, it, expect } from "vitest";
import { generatePaletteForProfile } from "./generate.js";

const hexRe = /^#[0-9a-fA-F]{6}$/;

describe("generatePaletteForProfile", () => {
  it("returns light and dark themes with valid hex tokens", () => {
    const palette = generatePaletteForProfile({
      primaryArchetype: "sage",
      secondaryArchetype: null,
      archetypeBalance: 0.5,
    });
    expect(palette.light).toBeDefined();
    expect(palette.dark).toBeDefined();
    expect(palette.light.bg).toMatch(hexRe);
    expect(palette.light.text).toMatch(hexRe);
    expect(palette.light.accent).toMatch(hexRe);
    expect(palette.dark.bg).toMatch(hexRe);
    expect(palette.dark.text).toMatch(hexRe);
  });

  it("returns same structure for everyman default", () => {
    const palette = generatePaletteForProfile({
      primaryArchetype: null,
      secondaryArchetype: null,
      archetypeBalance: 0.5,
    });
    expect(palette.light.accent).toBeDefined();
    expect(palette.light.accentOn).toMatch(hexRe);
    expect(palette.dark.accentMuted).toMatch(hexRe);
  });

  it("is deterministic for same profile", () => {
    const profile = {
      primaryArchetype: "creator",
      secondaryArchetype: "magician",
      archetypeBalance: 0.3,
    };
    const a = generatePaletteForProfile(profile);
    const b = generatePaletteForProfile(profile);
    expect(a.light.accent).toBe(b.light.accent);
    expect(a.dark.bg).toBe(b.dark.bg);
  });
});

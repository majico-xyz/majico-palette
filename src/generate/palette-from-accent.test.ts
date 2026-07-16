import { describe, expect, it } from "vitest";
import { generatePaletteOptionsFromSeed } from "./generate-palette-options-from-seed.js";
import { inferHarmonyFromTokens } from "./palette-from-accent.js";

describe("inferHarmonyFromTokens", () => {
  it("detects multi-accent harmonies from token shape", () => {
    const triadic = generatePaletteOptionsFromSeed("#603bff", 7).find(
      (o) => o.harmonyId === "triadic"
    );
    const tetradic = generatePaletteOptionsFromSeed("#603bff", 7).find(
      (o) => o.harmonyId === "tetradic"
    );
    expect(inferHarmonyFromTokens(triadic!.palette.light)).toBe("triadic");
    expect(inferHarmonyFromTokens(tetradic!.palette.light)).toBe("tetradic");
  });

  it("distinguishes monochromatic from analogous via muted hue delta", () => {
    const mono = generatePaletteOptionsFromSeed("#603bff", 7).find(
      (o) => o.harmonyId === "monochromatic"
    );
    const analog = generatePaletteOptionsFromSeed("#603bff", 7).find(
      (o) => o.harmonyId === "analogous"
    );
    expect(inferHarmonyFromTokens(mono!.palette.light)).toBe("monochromatic");
    expect(inferHarmonyFromTokens(analog!.palette.light)).toBe("analogous");
  });
});

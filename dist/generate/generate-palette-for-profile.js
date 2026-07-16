/**
 * Deterministic palette from archetype seed (culori).
 */
import { parse, formatHex, converter } from "culori";
import { ARCHETYPE_SEED_HEX } from "@majico-xyz/data";
import { buildTheme } from "./color-utils.js";
const rgbToOklch = converter("oklch");
const oklchToRgb = converter("rgb");
/**
 * Generate palette for a project. Deterministic from primary (and optional secondary) archetype.
 * Free tier: one palette set, 0 rerolls.
 */
export function generatePaletteForProfile(profile) {
    const primary = (profile.primaryArchetype || "everyman");
    const secondary = profile.secondaryArchetype;
    const balance = typeof profile.archetypeBalance === "number"
        ? profile.archetypeBalance
        : 0.5;
    const seedPrimary = ARCHETYPE_SEED_HEX[primary] ?? ARCHETYPE_SEED_HEX.everyman;
    const seedSecondary = secondary && ARCHETYPE_SEED_HEX[secondary]
        ? ARCHETYPE_SEED_HEX[secondary]
        : seedPrimary;
    const c1 = parse(seedPrimary);
    const c2 = parse(seedSecondary);
    if (!c1) {
        return {
            light: buildTheme(true, ARCHETYPE_SEED_HEX.everyman),
            dark: buildTheme(false, ARCHETYPE_SEED_HEX.everyman),
        };
    }
    if (!c2 || balance >= 1) {
        return {
            light: buildTheme(true, seedPrimary),
            dark: buildTheme(false, seedPrimary),
        };
    }
    const o1 = rgbToOklch(c1);
    const o2 = rgbToOklch(c2);
    if (!o1 || !o2) {
        return {
            light: buildTheme(true, seedPrimary),
            dark: buildTheme(false, seedPrimary),
        };
    }
    const l = o1.l * (1 - balance) + o2.l * balance;
    const c = o1.c * (1 - balance) + o2.c * balance;
    const h = o1.h * (1 - balance) + o2.h * balance;
    const blended = oklchToRgb({ mode: "oklch", l, c, h });
    const accentHex = blended ? formatHex(blended) : seedPrimary;
    return {
        light: buildTheme(true, accentHex),
        dark: buildTheme(false, accentHex),
    };
}

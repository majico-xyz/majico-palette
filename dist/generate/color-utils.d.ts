import type { ThemeTokens, Oklch } from "./types.js";
export declare function toOklch(hex: string): Oklch | undefined;
export declare function oklchToHex(o: Oklch): string;
/** Normalize hue to 0–360. */
export declare function normH(h: number): number;
/** Minimum OKLCH chroma to count an accent as vivid (not near-gray). */
export declare const MIN_BRAND_ACCENT_CHROMA = 0.1;
/** Fixes achromatic/unusable seeds without forcing every harmony vivid. */
export declare function normalizeSeedOklch(o: Oklch, fallbackHue?: number): Oklch;
/** Darken accent slightly for accentMuted (hover). */
export declare function muteAccent(hex: string, amount?: number): string;
export declare function accentOnColor(accentHex: string): string;
/** Build tokens for one theme (light or dark). Optional accentMutedHex and optional accent2/accent3 for triadic/tetradic. */
export declare function buildTheme(isLight: boolean, accentHex: string, accentMutedHex?: string, accent2Hex?: string, accent3Hex?: string): ThemeTokens;
/** Returns accent2/accent3 hex when the harmony defines them (triadic/tetradic). */
export declare function getAccent2Accent3(def: {
    accent2?: (o: Oklch) => string;
    accent3?: (o: Oklch) => string;
}, accentOklch: Oklch): {
    accent2Hex?: string;
    accent3Hex?: string;
};

import { parse, formatHex, converter, wcagLuminance } from "culori";
import type { ThemeTokens, Oklch } from "./types.js";

const rgbToOklch = converter("oklch");
const oklchToRgb = converter("rgb");

export function toOklch(hex: string): Oklch | undefined {
  const c = parse(hex);
  if (!c) return undefined;
  const o = rgbToOklch(c) as Oklch | undefined;
  if (!o || typeof o.l !== "number" || typeof o.c !== "number")
    return undefined;
  const h =
    typeof o.h === "number" && Number.isFinite(o.h)
      ? ((o.h % 360) + 360) % 360
      : 0;
  return { mode: "oklch", l: o.l, c: o.c, h };
}

export function oklchToHex(o: Oklch): string {
  const out = oklchToRgb(o);
  return out ? formatHex(out) : "#64748b";
}

/** Normalize hue to 0–360. */
export function normH(h: number): number {
  return ((h % 360) + 360) % 360;
}

/** Minimum OKLCH chroma to count an accent as vivid (not near-gray). */
export const MIN_BRAND_ACCENT_CHROMA = 0.1;

/** Fixes achromatic/unusable seeds without forcing every harmony vivid. */
export function normalizeSeedOklch(o: Oklch, fallbackHue: number = 220): Oklch {
  let h = Number.isFinite(o.h) ? normH(o.h) : normH(fallbackHue);
  let { l, c } = o;

  if (c < 0.04) {
    return {
      mode: "oklch",
      l: l < 0.35 ? 0.48 : l,
      c: Math.max(c, 0.05),
      h,
    };
  }
  if (l < 0.12) {
    return { mode: "oklch", l: 0.35, c, h };
  }
  return { mode: "oklch", l, c, h };
}

/** Darken accent slightly for accentMuted (hover). */
export function muteAccent(hex: string, amount: number = 0.15): string {
  const c = parse(hex);
  if (!c) return hex;
  const oklch = rgbToOklch(c) as Oklch | undefined;
  if (!oklch) return hex;
  const out = oklchToRgb({ ...oklch, l: Math.max(0, oklch.l - amount) });
  return out ? formatHex(out) : hex;
}

export function accentOnColor(accentHex: string): string {
  const c = parse(accentHex);
  const lum = c != null ? wcagLuminance(c) : 0.5;
  return lum > 0.4 ? "#0a0a0a" : "#fafafa";
}

/** Build tokens for one theme (light or dark). Optional accentMutedHex and optional accent2/accent3 for triadic/tetradic. */
export function buildTheme(
  isLight: boolean,
  accentHex: string,
  accentMutedHex?: string,
  accent2Hex?: string,
  accent3Hex?: string
): ThemeTokens {
  const muted = accentMutedHex ?? muteAccent(accentHex, isLight ? 0.15 : 0.08);
  const base = {
    bg: isLight ? "#ffffff" : "#0a0a0a",
    bgMuted: isLight ? "#f4f4f5" : "#18181b",
    text: isLight ? "#0a0a0a" : "#fafafa",
    textMuted: isLight ? "#52525b" : "#a1a1aa",
    accent: accentHex,
    accentOn: accentOnColor(accentHex),
    accentMuted: muted,
    border: isLight ? "#e4e4e7" : "#27272a",
  };
  if (accent2Hex != null) (base as ThemeTokens).accent2 = accent2Hex;
  if (accent3Hex != null) (base as ThemeTokens).accent3 = accent3Hex;
  return base as ThemeTokens;
}

/** Returns accent2/accent3 hex when the harmony defines them (triadic/tetradic). */
export function getAccent2Accent3(
  def: {
    accent2?: (o: Oklch) => string;
    accent3?: (o: Oklch) => string;
  },
  accentOklch: Oklch
): { accent2Hex?: string; accent3Hex?: string } {
  const out: { accent2Hex?: string; accent3Hex?: string } = {};
  if (def.accent2) out.accent2Hex = def.accent2(accentOklch);
  if (def.accent3) out.accent3Hex = def.accent3(accentOklch);
  return out;
}

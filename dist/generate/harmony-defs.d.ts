import type { HarmonyId, Oklch } from "./types.js";
/**
 * Hue offset (degrees) applied to the base seed to get this option's primary accent.
 * Ensures each of the 7 options has a distinct accent color instead of sharing one.
 */
export declare const HARMONY_ACCENT_HUE_OFFSET: Record<HarmonyId, number>;
/** Per-harmony accent chroma multiplier — muted harmonies stay professional; vivid ones pop. */
export declare const HARMONY_ACCENT_CHROMA_SCALE: Record<HarmonyId, number>;
/** Applies harmony-specific saturation while keeping a mix of muted and vivid options. */
export declare function applyHarmonyAccentChroma(base: Oklch, harmonyId: HarmonyId): Oklch;
/** Color harmony definitions: accentMuted required; accent2/accent3 only for triadic/tetradic. */
export declare const HARMONY_DEFS: Record<HarmonyId, {
    reason: string;
    accentMuted: (o: Oklch) => string;
    accent2?: (o: Oklch) => string;
    accent3?: (o: Oklch) => string;
}>;

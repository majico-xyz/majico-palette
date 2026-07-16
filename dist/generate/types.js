/** Harmony IDs used in mapping and API. */
export const HARMONY_IDS = [
    "monochromatic",
    "analogous",
    "complementary",
    "split_complementary",
    "triadic",
    "tetradic",
    "achromatic",
];
/** Which harmonies fit each archetype (from brand color theory mapping). Every archetype has at least two. */
export const ARCHETYPE_HARMONIES = {
    innocent: ["monochromatic", "analogous"],
    sage: ["monochromatic", "achromatic"],
    explorer: ["analogous", "tetradic"],
    outlaw: ["complementary", "achromatic"],
    magician: ["split_complementary", "triadic"],
    hero: ["complementary", "triadic"],
    lover: ["analogous", "monochromatic"],
    jester: ["complementary", "triadic", "tetradic"],
    everyman: ["analogous", "triadic"],
    caregiver: ["analogous", "monochromatic"],
    ruler: ["triadic", "complementary"],
    creator: ["split_complementary", "triadic"],
};

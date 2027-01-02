/**
 * Binding cloth: the one colour a title is shown on across the site (home
 * stage, covers in lists, book page). A design choice, not bibliographic
 * data. Every colour carries white text at 5.5:1 or more.
 */
const CLOTH: Record<string, string> = {
  "chan-buddhism-sinicization-essays": "#6b4a28", // lower half of its cover
  "study-of-chinese-bureaucratic-politics": "#2f4450", // blue-grey of old ink
  "century-of-reform-modern-china": "#40533f", // moss
  "china-development-strategy-policy-practice": "#85532f", // copper lettering on its covers
  "weight-of-institutions": "#4a4742", // the stone rubbing on its cover
};

/** Used for a new title until it is given a cloth of its own. */
export const DEFAULT_CLOTH = "#3f4247";

export const clothOf = (workId?: string) => (workId && CLOTH[workId]) || DEFAULT_CLOTH;

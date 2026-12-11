/** CV sections that can be switched on/off and reordered through the `sections` query parameter. */
export const CV_SECTIONS = ["profile", "competencies", "projects", "experience", "knowledge", "education", "certs", "languages"] as const;
export type CvSectionId = (typeof CV_SECTIONS)[number];

/** Default order = the order the templates have always used. */
export const CV_DEFAULT_SECTIONS: readonly CvSectionId[] = CV_SECTIONS;

/** A CV needs at least one of these, otherwise it would be only a list of side facts. */
const CONTENT: readonly CvSectionId[] = ["profile", "experience"];

/** Sections shown in the sidebar of the modern template: only on/off applies there, not the order. */
export const CV_SIDEBAR_SECTIONS: readonly CvSectionId[] = ["competencies", "knowledge", "education", "certs", "languages"];

/**
 * Untrusted `sections=a,b,c` → whitelist, no duplicates, order kept.
 * Missing, empty or without any content section → default (never an empty CV).
 */
export function parseSections(raw: unknown): CvSectionId[] {
  // a repeated query parameter arrives as an array at runtime: treat anything but a string as absent
  if (typeof raw !== "string") return [...CV_DEFAULT_SECTIONS];
  const out: CvSectionId[] = [];
  for (const part of raw.split(",")) {
    const id = part.trim() as CvSectionId;
    if ((CV_SECTIONS as readonly string[]).includes(id) && !out.includes(id)) out.push(id);
  }
  return out.some((s) => CONTENT.includes(s)) ? out : [...CV_DEFAULT_SECTIONS];
}

export const isDefaultSections = (s: readonly CvSectionId[]): boolean => s.length === CV_DEFAULT_SECTIONS.length && s.every((id, i) => id === CV_DEFAULT_SECTIONS[i]);

/** Whether switching `id` off would leave the CV without a content section. */
export const isLastContent = (s: readonly CvSectionId[], id: CvSectionId): boolean => CONTENT.includes(id) && s.filter((x) => CONTENT.includes(x)).length === 1;

/** Section turned on again: placed before the first active section that follows it by default. */
export function insertSection(s: readonly CvSectionId[], id: CvSectionId): CvSectionId[] {
  const rank = (x: CvSectionId) => CV_SECTIONS.indexOf(x);
  const at = s.findIndex((x) => rank(x) > rank(id));
  return at === -1 ? [...s, id] : [...s.slice(0, at), id, ...s.slice(at)];
}

/**
 * Moves an active section one step up (-1) or down (+1). In the modern template only the main
 * column sections are ordered, so the step is taken among those (sidebar sections keep their place).
 */
export function moveSection(s: readonly CvSectionId[], id: CvSectionId, dir: -1 | 1, modern = false): CvSectionId[] {
  const peers = mainSections(s, modern);
  const j = peers.indexOf(id) + dir;
  if (!peers.includes(id) || j < 0 || j >= peers.length) return [...s];
  const a = s.indexOf(id);
  const b = s.indexOf(peers[j]);
  const next = [...s];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

/** Order for the main column of the modern template and for one-column templates. */
export const mainSections = (s: readonly CvSectionId[], modern: boolean): CvSectionId[] => (modern ? s.filter((x) => !CV_SIDEBAR_SECTIONS.includes(x)) : [...s]);
export const sidebarSections = (s: readonly CvSectionId[]): CvSectionId[] => CV_SIDEBAR_SECTIONS.filter((x) => s.includes(x));

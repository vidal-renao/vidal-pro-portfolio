/** Languages shown on the public page, in display order. Levels are kept only in the CVs. */
export const PUBLIC_LANGUAGE_IDS = ["de", "en", "es"] as const;

export function publicLanguages<T extends { id: string }>(all: readonly T[]): T[] {
  return PUBLIC_LANGUAGE_IDS.flatMap((id) => all.filter((l) => l.id === id));
}

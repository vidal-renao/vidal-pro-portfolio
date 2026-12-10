import type { CvProjectGroupId } from "./profileContent";

/** Sub-headings of the general profile's Projects section. */
export const PROJECT_GROUP_LABELS: Record<string, Record<CvProjectGroupId, string>> = {
  en: { systems: "Systems", ai: "AI & automation" },
  de: { systems: "Systeme", ai: "KI & Automatisierung" },
  es: { systems: "Sistemas", ai: "IA y automatización" },
};

export function projectGroupLabel(locale: string, id: CvProjectGroupId): string {
  return (PROJECT_GROUP_LABELS[locale] ?? PROJECT_GROUP_LABELS.en)[id];
}

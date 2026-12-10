/** Single source for the contact data printed on every CV (PDF and Word). */
export const CV_PHONE = "+41 77 972 62 99";

export const CV_LINKS = {
  web: "vidal-pro-portfolio.vercel.app",
  linkedin: "linkedin.com/in/vidalrenao",
  github: "github.com/vidal-renao",
} as const;

const CV_LOCATION: Record<string, string> = { de: "Schweiz & Liechtenstein", en: "Switzerland & Liechtenstein", es: "Suiza y Liechtenstein" };

/** Home location in the CV's own language. */
export function cvLocation(locale: string): string {
  return CV_LOCATION[locale] ?? CV_LOCATION.en;
}

export interface CvContactInput {
  locale: string;
  email: string;
  /** Translated residence/work-permit line, e.g. "EU citizen | Permit B". */
  residency: string;
  /** The general profile also lists the portfolio website. */
  includeWeb?: boolean;
}

/** Contact items in print order: location, phone, email, [web], LinkedIn, GitHub, permit. */
export function cvContactLines({ locale, email, residency, includeWeb = false }: CvContactInput): string[] {
  return [
    cvLocation(locale),
    CV_PHONE,
    email,
    ...(includeWeb ? [CV_LINKS.web] : []),
    CV_LINKS.linkedin,
    CV_LINKS.github,
    residency,
  ];
}

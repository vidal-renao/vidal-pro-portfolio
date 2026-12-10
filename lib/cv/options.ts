import { z } from "zod";
import { EMAIL_ADDRESSES } from "./emailVariants";

export const CV_PROFILES = ["fullstack", "systems", "general"] as const;
export const CV_TEMPLATES = ["ats", "modern", "executive"] as const;
export const CV_PALETTES = ["petrol", "graphite", "navy", "forest", "burgundy", "slate", "indigo", "teal", "copper", "mono"] as const;
export const CV_PHOTO_SHAPES = ["circle", "rect", "framed"] as const;
export const CV_LOCALES = ["es", "de", "en"] as const;
const CV_EMAILS = Object.keys(EMAIL_ADDRESSES) as [keyof typeof EMAIL_ADDRESSES, ...(keyof typeof EMAIL_ADDRESSES)[]];

export type CvProfile = (typeof CV_PROFILES)[number];
export type CvTemplate = (typeof CV_TEMPLATES)[number];
export type CvPalette = (typeof CV_PALETTES)[number];
export type CvPhotoShape = (typeof CV_PHOTO_SHAPES)[number];
export type CvLocale = (typeof CV_LOCALES)[number];

export interface CvOptions {
  variant: CvProfile;
  template: CvTemplate;
  palette: CvPalette;
  /** Custom accent colour as #RRGGBB; overrides the palette when present. */
  accent: string | undefined;
  photo: boolean;
  shape: CvPhotoShape;
  lang: CvLocale;
  email: keyof typeof EMAIL_ADDRESSES;
}

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Validates untrusted query parameters. Every field falls back to a safe default, so a bad value
 * never breaks the page and never reaches CSS or HTML unchecked.
 */
export function parseCvOptions(raw: Record<string, string | undefined>, fallbackLocale: string): CvOptions {
  const lang: CvLocale = (CV_LOCALES as readonly string[]).includes(fallbackLocale) ? (fallbackLocale as CvLocale) : "en";
  const schema = z.object({
    variant: z.enum(CV_PROFILES).catch("fullstack"),
    template: z.enum(CV_TEMPLATES).catch("ats"),
    palette: z.enum(CV_PALETTES).catch("petrol"),
    accent: z.string().regex(HEX).optional().catch(undefined),
    photo: z.enum(["0", "1"]).transform((v) => v === "1").catch(true),
    shape: z.enum(CV_PHOTO_SHAPES).catch("circle"),
    lang: z.enum(CV_LOCALES).catch(lang),
    email: z.enum(CV_EMAILS).catch("outlook"),
  });
  const parsed = schema.parse({ ...raw, photo: raw.photo ?? "1" });
  return { ...parsed, accent: parsed.accent };
}

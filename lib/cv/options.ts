import { z } from "zod";
import { EMAIL_ADDRESSES } from "./emailVariants";
import { parseSections, type CvSectionId } from "./sections";

export const CV_PROFILES = ["fullstack", "systems", "general"] as const;
export const CV_TEMPLATES = ["ats", "classic", "minimal", "modern", "executive"] as const;
export const CV_HEADERS = ["auto", "band", "line", "none"] as const;
export const CV_DENSITIES = ["normal", "compact"] as const;
export const CV_PALETTES = ["petrol", "graphite", "navy", "forest", "burgundy", "slate", "indigo", "teal", "copper", "mono"] as const;
export const CV_PHOTO_SHAPES = ["circle", "rounded", "square"] as const;
export const CV_PHOTO_BORDERS = ["none", "thin", "medium"] as const;
export const CV_BORDER_COLOR_NAMES = ["accent", "white", "dark"] as const;
export const CV_PHOTO_TONES = ["color", "mono"] as const;
export const CV_PHOTO_FOCUS = ["top", "center"] as const;
/** Old URL values kept working: `rect` is now `rounded`, `framed` is now `square`. */
const SHAPE_ALIASES: Record<string, string> = { rect: "rounded", framed: "square" };
export const CV_LOCALES = ["es", "de", "en"] as const;
const CV_EMAILS = Object.keys(EMAIL_ADDRESSES) as [keyof typeof EMAIL_ADDRESSES, ...(keyof typeof EMAIL_ADDRESSES)[]];

export type CvProfile = (typeof CV_PROFILES)[number];
export type CvTemplate = (typeof CV_TEMPLATES)[number];
export type CvHeader = (typeof CV_HEADERS)[number];
export type CvDensity = (typeof CV_DENSITIES)[number];
export type CvPalette = (typeof CV_PALETTES)[number];
export type CvPhotoShape = (typeof CV_PHOTO_SHAPES)[number];
export type CvPhotoBorder = (typeof CV_PHOTO_BORDERS)[number];
export type CvPhotoTone = (typeof CV_PHOTO_TONES)[number];
export type CvPhotoFocus = (typeof CV_PHOTO_FOCUS)[number];
/** A named colour (accent, white, dark) or a validated #RRGGBB. */
export type CvBorderColor = (typeof CV_BORDER_COLOR_NAMES)[number] | `#${string}`;
export type CvLocale = (typeof CV_LOCALES)[number];

export interface CvOptions {
  variant: CvProfile;
  template: CvTemplate;
  header: CvHeader;
  density: CvDensity;
  palette: CvPalette;
  /** Custom accent colour as #RRGGBB; overrides the palette when present. */
  accent: string | undefined;
  photo: boolean;
  shape: CvPhotoShape;
  border: CvPhotoBorder;
  borderColor: CvBorderColor;
  photoTone: CvPhotoTone;
  photoFocus: CvPhotoFocus;
  /** Active sections in display order (see sections.ts). */
  sections: CvSectionId[];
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
    header: z.enum(CV_HEADERS).catch("auto"),
    density: z.enum(CV_DENSITIES).catch("normal"),
    palette: z.enum(CV_PALETTES).catch("petrol"),
    accent: z.string().regex(HEX).optional().catch(undefined),
    photo: z.enum(["0", "1"]).transform((v) => v === "1").catch(true),
    shape: z.enum(CV_PHOTO_SHAPES).catch("circle"),
    border: z.enum(CV_PHOTO_BORDERS).catch("medium"),
    borderColor: z.union([z.enum(CV_BORDER_COLOR_NAMES), z.string().regex(HEX)]).catch("white"),
    photoTone: z.enum(CV_PHOTO_TONES).catch("color"),
    photoFocus: z.enum(CV_PHOTO_FOCUS).catch("top"),
    lang: z.enum(CV_LOCALES).catch(lang),
    email: z.enum(CV_EMAILS).catch("outlook"),
  });
  const shape = raw.shape === undefined ? undefined : (SHAPE_ALIASES[raw.shape] ?? raw.shape);
  const parsed = schema.parse({ ...raw, shape, photo: raw.photo ?? "1" });
  return { ...parsed, accent: parsed.accent, borderColor: parsed.borderColor as CvBorderColor, sections: parseSections(raw.sections) };
}

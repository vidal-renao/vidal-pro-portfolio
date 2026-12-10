import type { CvPalette } from "./options";

/** Accent per palette: sober, with >= 7:1 contrast against white text. */
const PALETTE_ACCENTS: Record<CvPalette, string> = {
  petrol: "#134E66",
  graphite: "#2F3640",
  navy: "#1B3A6B",
  forest: "#1F5A3A",
  burgundy: "#6E1F2E",
  slate: "#475569",
  indigo: "#3F3D99",
  teal: "#0F6B6B",
  copper: "#8A4B1F",
  mono: "#111111",
};

export interface CvTheme {
  /** Main colour: header band, section bars. */
  accent: string;
  /** Text colour on top of the accent (white or near-black). */
  on: string;
  /** Accent darkened until it reads on white (company names, small labels). */
  ink: string;
  /** Mid tone for bullets and rules. */
  mid: string;
  /** Very light tint for label backgrounds. */
  tint: string;
  /** Dark tone for headings. */
  dark: string;
}

type Rgb = [number, number, number];

function toRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
}

function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = toRgb(a);
  const [br, bg, bb] = toRgb(b);
  return toHex([ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t]);
}

function luminance(hex: string): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = toRgb(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2.x contrast ratio between two #RRGGBB colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The original petrol look is kept pixel-identical rather than derived. */
const PETROL: CvTheme = { accent: "#134e66", on: "#ffffff", ink: "#1a5f7a", mid: "#2c7a93", tint: "#e4f0f6", dark: "#0e3b50" };

/** Palette accent, or the validated custom accent (#RRGGBB) when given. */
export function resolveTheme(palette: CvPalette, accent: string | undefined): CvTheme {
  if (palette === "petrol" && accent === undefined) return PETROL;
  const base = (accent ?? PALETTE_ACCENTS[palette]).toLowerCase();
  const on = contrastRatio(base, "#ffffff") >= 4.5 ? "#ffffff" : "#111111";
  let ink = base;
  for (let i = 0; i < 20 && contrastRatio(ink, "#ffffff") < 4.5; i += 1) ink = mix(ink, "#000000", 0.12);
  return {
    accent: base,
    on,
    ink,
    mid: mix(base, "#ffffff", 0.25),
    tint: mix(base, "#ffffff", 0.9),
    dark: mix(base, "#000000", 0.3),
  };
}

/** CSS custom properties for the theme; every value is a generated #rrggbb string. */
export function themeCssVars(t: CvTheme): string {
  return `--cv-accent:${t.accent};--cv-on:${t.on};--cv-ink:${t.ink};--cv-mid:${t.mid};--cv-tint:${t.tint};--cv-dark:${t.dark}`;
}

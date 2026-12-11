import type { CvOptions } from "./options";
import type { CvTheme } from "./themes";

/** Border thickness in CSS pixels, shared by the print view and the Word photo so both look the same. */
export const BORDER_PX = { none: 0, thin: 2, medium: 4 } as const;

/** Resolves the chosen border colour to a #rrggbb string (the name is looked up in the theme, the hex was validated upstream). */
export function resolveBorderColor(color: CvOptions["borderColor"], theme: CvTheme): string {
  if (color === "accent") return theme.accent;
  if (color === "white") return "#ffffff";
  if (color === "dark") return theme.dark;
  return color.toLowerCase();
}

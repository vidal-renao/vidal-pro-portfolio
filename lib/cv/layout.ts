import type { CvOptions, CvTemplate } from "./options";

/** How the document is laid out once template, header choice and density are combined. */
export interface CvLayout {
  /** Effective template (modern with header "none" becomes minimal). */
  template: CvTemplate;
  /** Header style: band (coloured), line (accent rule), none (plain text) or side (modern sidebar). */
  head: "band" | "line" | "none" | "side";
  /** Section headings: filled bars or a thin rule. */
  bars: "fill" | "rule";
  compact: boolean;
}

const ONE_COLUMN: Record<Exclude<CvTemplate, "modern">, { head: "band" | "line" | "none"; bars: "fill" | "rule" }> = {
  ats: { head: "line", bars: "rule" },
  classic: { head: "line", bars: "fill" },
  minimal: { head: "none", bars: "rule" },
  executive: { head: "band", bars: "fill" },
};

/**
 * Single source of truth for print view and Word. The sidebar template has no header of its own to
 * switch, so "none" turns it into the minimal template and band/line are ignored there.
 */
export function resolveLayout(options: Pick<CvOptions, "template" | "header" | "density">): CvLayout {
  const compact = options.density === "compact";
  if (options.template === "modern") {
    if (options.header !== "none") return { template: "modern", head: "side", bars: "rule", compact };
    return { template: "minimal", ...ONE_COLUMN.minimal, compact };
  }
  const base = ONE_COLUMN[options.template];
  return { template: options.template, head: options.header === "auto" ? base.head : options.header, bars: base.bars, compact };
}

"use client";

import { useEffect } from "react";

const MM = 96 / 25.4;
/** Usable height of n A4 pages with the print margins (first page has no top margin). */
const capacity = (pages: number) => (297 + 279 * (pages - 1)) * MM;

/**
 * Keeps the CV within `maxPages`: measures the document and, when it runs over, tightens spacing
 * in two steps. Reports the final page count to the parent window (live preview).
 */
export default function PageFit({ maxPages = 2, preview = false }: { maxPages?: number; preview?: boolean }) {
  useEffect(() => {
    const cv = document.querySelector<HTMLElement>(".cv");
    if (!cv) return;
    if (preview) document.body.classList.add("cv-preview");
    const pagesOf = () => Math.max(1, Math.ceil((cv.scrollHeight - 297 * MM) / (279 * MM)) + 1);
    const fit = () => {
      cv.classList.remove("cv-tight", "cv-tighter");
      if (pagesOf() > maxPages) cv.classList.add("cv-tight");
      if (pagesOf() > maxPages) cv.classList.add("cv-tighter");
      const pages = pagesOf();
      cv.dataset.cvPages = String(pages);
      cv.dataset.cvFits = String(cv.scrollHeight <= capacity(maxPages));
      if (preview) window.parent?.postMessage({ type: "cv-pages", pages, height: cv.scrollHeight }, window.location.origin);
    };
    fit();
    void document.fonts?.ready.then(fit);
  }, [maxPages, preview]);
  return null;
}

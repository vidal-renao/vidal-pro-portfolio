"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { claimFirstVisit, isQrExcludedPath } from "@/lib/first-visit";
import { QrSvg } from "./QrSvg";

interface FirstVisitQrProps {
  path: string;
  viewSize: number;
  host: string;
  labels: { title: string; caption: string; alt: string; close: string; open: string; bar: string };
}

/** Delay after load before the card appears, so it never competes with the first paint. */
const SHOW_AFTER_MS = 3000;

/**
 * QR card shown once per browser. Desktop: a card in the lower corner. Phones: a compact bar that opens the QR on tap
 * (a phone cannot scan its own screen, so the bar must not cover the page). Closable with the button and Esc; never takes focus.
 */
export function FirstVisitQr({ path, viewSize, host, labels }: FirstVisitQrProps) {
  // Path without the locale prefix (/en/cv -> /cv).
  const pathname = (usePathname() ?? "/").replace(/^\/(en|de|es)(?=\/|$)/, "") || "/";
  const excluded = isQrExcludedPath(pathname);
  const [shown, setShown] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (excluded) return;
    const timer = window.setTimeout(() => {
      let storage: Storage | null = null;
      try { storage = window.localStorage; } catch { storage = null; }
      if (claimFirstVisit(storage)) setShown(true);
    }, SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [excluded]);

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setShown(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown]);

  if (!shown || excluded) return null;

  return (
    <aside aria-label={labels.title} data-first-visit-qr className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)]">
      {!expanded && (
        <button type="button" onClick={() => setExpanded(true)} aria-label={labels.open} className="flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-raised px-4 text-sm font-semibold text-ink shadow-lg md:hidden">
          {labels.bar}
        </button>
      )}
      <div className={`${expanded ? "block" : "hidden"} w-64 rounded-3xl border border-line-strong bg-raised p-4 shadow-lg md:block`}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">{labels.title}</p>
          <button type="button" onClick={() => setShown(false)} aria-label={labels.close} className="flex h-11 w-11 items-center justify-center rounded-full text-lg text-muted hover:text-ink">×</button>
        </div>
        <QrSvg path={path} viewSize={viewSize} label={labels.alt} className="mx-auto mt-1 h-44 w-44 rounded-2xl" />
        <p className="mt-3 text-center text-sm text-muted">{labels.caption}</p>
        <p className="mt-1 break-all text-center text-xs text-dim">{host}</p>
      </div>
    </aside>
  );
}

"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { claimFirstVisit, isQrExcludedPath } from "@/lib/first-visit";
import { QrSvg } from "./QrSvg";

interface FirstVisitQrProps {
  path: string;
  viewSize: number;
  host: string;
  labels: { title: string; caption: string; alt: string; close: string };
}

/** Delay after load before the card appears, so it never competes with the first paint. */
const SHOW_AFTER_MS = 3000;

/**
 * QR card shown once per browser, sized to the screen: on phones a bottom sheet across the width (above the fixed bottom
 * bar), from 768 px a card in the lower-right corner. The QR scales down on short screens (landscape phones).
 * Closable with the button and Esc; never takes focus.
 */
export function FirstVisitQr({ path, viewSize, host, labels }: FirstVisitQrProps) {
  // Path without the locale prefix (/en/cv -> /cv).
  const pathname = (usePathname() ?? "/").replace(/^\/(en|de|es)(?=\/|$)/, "") || "/";
  const excluded = isQrExcludedPath(pathname);
  const [shown, setShown] = useState(false);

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
    <aside
      aria-label={labels.title}
      data-first-visit-qr
      className="fixed inset-x-4 bottom-[max(5rem,calc(env(safe-area-inset-bottom)+4.5rem))] z-40 mx-auto max-h-[calc(100dvh-7rem)] max-w-sm overflow-y-auto rounded-3xl border border-line-strong bg-raised p-4 shadow-lg md:inset-x-auto md:bottom-4 md:right-4 md:mx-0 md:w-72 md:max-h-[calc(100dvh-2rem)]"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">{labels.title}</p>
        <button type="button" onClick={() => setShown(false)} aria-label={labels.close} className="flex h-11 w-11 items-center justify-center rounded-full text-lg text-muted hover:text-ink">×</button>
      </div>
      <QrSvg path={path} viewSize={viewSize} label={labels.alt} className="mx-auto mt-1 aspect-square w-[min(11rem,38dvh)] min-w-28 rounded-2xl md:w-[min(13rem,38dvh)]" />
      <p className="mt-3 text-center text-sm text-muted">{labels.caption}</p>
      <p className="mt-1 break-all text-center text-xs text-dim">{host}</p>
    </aside>
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { RECEDE_AFTER_MS, claimFirstVisit, isQrExcludedPath, shouldRecedeOnScroll } from "@/lib/first-visit";
import { shareLink } from "@/lib/share";
import { QrSvg } from "./QrSvg";

/** Event the header button sends to open or close the card at any time. */
export const TOGGLE_QR_EVENT = "vidal:toggle-qr";

interface FirstVisitQrProps {
  path: string;
  viewSize: number;
  url: string;
  host: string;
  name: string;
  labels: { title: string; role: string; caption: string; alt: string; close: string; share: string; copied: string; copyFailed: string };
}

/** Delay after load before the card appears, so it never competes with the first paint. */
const SHOW_AFTER_MS = 3000;

/**
 * Small QR card. Shown once per browser on the first visit, then it steps aside by itself (after a while or when the
 * first screen is scrolled past). The header button brings it back whenever it is wanted. Never takes focus on its own;
 * when opened from the header, focus goes to its close button. Closable with the button and Esc.
 */
export function FirstVisitQr({ path, viewSize, url, host, name, labels }: FirstVisitQrProps) {
  // Path without the locale prefix (/en/cv -> /cv).
  const pathname = (usePathname() ?? "/").replace(/^\/(en|de|es)(?=\/|$)/, "") || "/";
  const excluded = isQrExcludedPath(pathname);
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [status, setStatus] = useState<"" | "copied" | "failed">("");
  const auto = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);

  const hide = useCallback(() => { setOpen(false); setEntered(false); }, []);

  const show = useCallback((fromUser: boolean) => {
    auto.current = !fromUser;
    focusOnOpen.current = fromUser;
    setStatus("");
    setOpen(true);
  }, []);

  useEffect(() => {
    if (excluded) return;
    const timer = window.setTimeout(() => {
      let storage: Storage | null = null;
      try { storage = window.localStorage; } catch { storage = null; }
      if (claimFirstVisit(storage)) show(false);
    }, SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [excluded, show]);

  useEffect(() => {
    const toggle = () => { if (open) hide(); else show(true); };
    window.addEventListener(TOGGLE_QR_EVENT, toggle);
    return () => window.removeEventListener(TOGGLE_QR_EVENT, toggle);
  }, [open, show, hide]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => setEntered(true));
    if (focusOnOpen.current) closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    window.addEventListener("keydown", onKey);
    let timer = 0;
    const onScroll = () => { if (shouldRecedeOnScroll(window.scrollY, window.innerHeight)) hide(); };
    if (auto.current) {
      timer = window.setTimeout(hide, RECEDE_AFTER_MS);
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open, hide]);

  async function onShare() {
    auto.current = false; // the visitor is interacting: stop the automatic recede
    const nav = typeof navigator === "undefined" ? undefined : navigator;
    const result = await shareLink(
      {
        share: nav && "share" in nav ? (d) => nav.share(d) : undefined,
        writeText: nav?.clipboard ? (t) => nav.clipboard.writeText(t) : undefined,
      },
      { url, title: `${name} · ${labels.title}` },
    );
    if (result === "copied") setStatus("copied");
    else if (result === "failed") setStatus("failed");
  }

  if (!open) return null;

  return (
    <aside
      aria-label={labels.title}
      data-first-visit-qr
      onPointerDown={() => { auto.current = false; }}
      className={`fixed inset-x-3 bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4.25rem))] z-40 mx-auto max-w-sm overflow-hidden rounded-2xl border border-line-strong bg-raised p-3 pt-4 shadow-xl shadow-black/40 motion-safe:transition-[opacity,transform] motion-safe:duration-300 md:inset-x-auto md:bottom-4 md:right-4 md:mx-0 md:w-60 md:p-4 md:pt-5 ${entered ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-accent via-sw to-transparent" />
      <button ref={closeRef} type="button" onClick={hide} aria-label={labels.close} className="absolute right-1 top-1.5 flex h-11 w-11 items-center justify-center rounded-full text-lg text-muted hover:text-ink">×</button>
      <div className="flex items-center gap-3 md:flex-col md:items-stretch md:gap-3">
        <QrSvg path={path} viewSize={viewSize} label={labels.alt} className="aspect-square w-28 flex-none rounded-xl md:mx-auto md:w-28" />
        <div className="min-w-0 flex-1 pr-8 md:pr-0">
          <p className="flex items-center gap-2 md:justify-center">
            <BrandMark className="h-4 w-5 flex-none" />
            <span className="truncate text-sm font-semibold text-ink">{name}</span>
          </p>
          <p className="mt-0.5 truncate text-xs text-dim md:text-center">{labels.role}</p>
          <p className="mt-2 text-sm text-muted md:text-center">{labels.caption}</p>
          <p className="truncate text-xs text-dim md:hidden">{host}</p>
          <button type="button" onClick={onShare} className="mt-2 flex min-h-11 w-full items-center justify-center rounded-xl border border-line-strong bg-white/[0.04] px-3 text-sm font-semibold text-ink transition-colors hover:bg-white/[0.08]">
            {labels.share}
          </button>
          <p role="status" aria-live="polite" className="mt-1 min-h-4 text-center text-xs text-sw-soft">{status === "copied" ? labels.copied : status === "failed" ? labels.copyFailed : ""}</p>
        </div>
      </div>
    </aside>
  );
}

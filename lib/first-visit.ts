/** Local flag (not a cookie) that remembers the QR card was shown. Bump the suffix to show it to everyone again. */
export const QR_SEEN_KEY = "vidal-qr-seen-v1";

/** Pages where the card is never shown: the CV tools and the legal page. */
const EXCLUDED = ["/cv", "/print", "/privacy"] as const;

/** `pathname` is the path without the locale prefix, as `usePathname` from `@/i18n/navigation` returns it. */
export function isQrExcludedPath(pathname: string): boolean {
  return EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * True exactly once per browser: when the flag was not set and could be stored.
 * If the storage is missing or refuses to read or write, the answer is false, so the card never
 * reappears on every page load.
 */
export function claimFirstVisit(storage: Pick<Storage, "getItem" | "setItem"> | null): boolean {
  if (!storage) return false;
  try {
    if (storage.getItem(QR_SEEN_KEY) !== null) return false;
    storage.setItem(QR_SEEN_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

/** The auto-shown card steps aside after this long, so it never stays over the content. */
export const RECEDE_AFTER_MS = 12000;

/** True once the visitor has scrolled past most of the first screen. */
export function shouldRecedeOnScroll(scrollY: number, viewportHeight: number): boolean {
  return scrollY > viewportHeight * 0.8;
}

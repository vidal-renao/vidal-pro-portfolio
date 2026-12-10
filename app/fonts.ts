import localFont from "next/font/local";

/**
 * Same Geist Sans file the `geist` package ships, declared here to set `display: "optional"`.
 * With the package default (`swap`) the font replaced the fallback after first paint, which re-wrapped the
 * hero text and moved the whole block (CLS 0.274 in Lighthouse). With `optional` a slow load keeps the
 * size-adjusted fallback for that view, so nothing moves; with a warm cache Geist is used from the start.
 */
export const geistSans = localFont({
  src: "../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "optional",
});

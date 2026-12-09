// 800x800 channel avatar from the BrandMark symbol (components/ui/BrandMark.tsx).
// Run from the repo root: node brand/banners/render-avatar.mjs
import { chromium } from "@playwright/test";
import { existsSync, readFileSync, statSync } from "node:fs";

const OUT = "brand/banners/youtube-avatar-800x800.png";
const CHROME = process.env.PW_CHROMIUM_PATH;
const source = readFileSync("components/ui/BrandMark.tsx", "utf8");
const paths = [...source.matchAll(/<path d="([^"]+)"/g)].map((m) => `<path d="${m[1]}"/>`).join("");
const stops = [...source.matchAll(/offset="([^"]+)" stopColor="([^"]+)"/g)].map((m) => `<stop offset="${m[1]}" stop-color="${m[2]}"/>`).join("");
if (!paths || !stops) throw new Error("BrandMark.tsx: paths or gradient stops not found");

// viewBox is the symbol's own bounding box, so it sits optically centred; 440px = 55% of the circle.
const html = `<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;width:800px;height:800px;overflow:hidden}
body{display:flex;align-items:center;justify-content:center;background:
radial-gradient(circle at 78% 18%,rgba(129,140,248,.26),transparent 55%),
radial-gradient(circle at 14% 72%,rgba(34,211,238,.15),transparent 55%),
radial-gradient(circle at 50% 50%,rgba(21,158,255,.10),transparent 48%),
linear-gradient(180deg,#0B1425,#080E1C)}
svg{width:440px;height:${Math.round((440 * 78) / 107)}px;filter:drop-shadow(0 0 28px rgba(36,178,255,.35))}
</style><svg viewBox="3 7 107 78" id="mark"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0.9">${stops}</linearGradient></defs><g fill="url(#g)">${paths}</g></svg>`;

const browser = await chromium.launch(CHROME && existsSync(CHROME) ? { executablePath: CHROME } : {});
const page = await browser.newPage({ viewport: { width: 800, height: 800 }, deviceScaleFactor: 1 });
await page.setContent(html);
const box = await page.locator("#mark").boundingBox();
await page.screenshot({ path: OUT });
// Circular preview as YouTube crops it.
await page.addStyleTag({ content: "html{background:#fff}body{clip-path:circle(400px at 400px 400px)}" });
await page.screenshot({ path: "brand/banners/youtube-avatar-circle-preview.png" });
await browser.close();
const png = readFileSync(OUT);
console.log(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)} ${(statSync(OUT).size / 1024).toFixed(0)} KB, mark ${Math.round(box.width)}x${Math.round(box.height)} at ${Math.round(box.x)},${Math.round(box.y)}`);

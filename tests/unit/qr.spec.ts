import { test, expect } from "@playwright/test";
import { QUIET_ZONE, encodeQr, qrPathData, qrPngDataUri, qrSvgMarkup, svgDataUri } from "../../lib/qr";

const URL = "https://vidal-pro-portfolio.vercel.app";

/** The three finder patterns: a dark 7x7 frame, a light ring and a dark 3x3 centre. */
function hasFinder(dark: boolean[][], top: number, left: number): boolean {
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const edge = r === 0 || r === 6 || c === 0 || c === 6;
      const centre = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      if (dark[top + r][left + c] !== (edge || centre)) return false;
    }
  }
  return true;
}

test("the matrix is a valid, square QR symbol with its three finder patterns", () => {
  const qr = encodeQr(URL);
  expect(qr.dark).toHaveLength(qr.size);
  expect((qr.size - 21) % 4).toBe(0);
  expect(hasFinder(qr.dark, 0, 0)).toBe(true);
  expect(hasFinder(qr.dark, 0, qr.size - 7)).toBe(true);
  expect(hasFinder(qr.dark, qr.size - 7, 0)).toBe(true);
});

test("the path data draws exactly the dark modules, inside the quiet zone", () => {
  const qr = encodeQr(URL);
  const cells = new Set([...qrPathData(qr).matchAll(/M(\d+) (\d+)h1v1h-1z/g)].map((m) => `${Number(m[1]) - QUIET_ZONE},${Number(m[2]) - QUIET_ZONE}`));
  const expected = new Set<string>();
  qr.dark.forEach((row, r) => row.forEach((d, c) => { if (d) expected.add(`${c},${r}`); }));
  expect(cells).toEqual(expected);
  expect(qrPathData(qr).replace(/M\d+ \d+h1v1h-1z/g, "")).toBe("");
});

test("the SVG download is standalone, light-backed and has a 4-module quiet zone", () => {
  const svg = qrSvgMarkup(URL);
  const size = encodeQr(URL).size + 2 * QUIET_ZONE;
  expect(QUIET_ZONE).toBeGreaterThanOrEqual(4);
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toContain(`viewBox="0 0 ${size} ${size}"`);
  expect(svg).toContain('fill="#ffffff"');
  expect(svg).not.toContain("<script");
  expect(svgDataUri(svg).startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
  expect(decodeURIComponent(svgDataUri(svg).split(",")[1])).toBe(svg);
});

test("the PNG download is at least 1024 px wide", async () => {
  const uri = await qrPngDataUri(URL);
  expect(uri.startsWith("data:image/png;base64,")).toBe(true);
  const png = Buffer.from(uri.split(",")[1], "base64");
  expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
  expect(png.readUInt32BE(16)).toBeGreaterThanOrEqual(1024);
  expect(png.readUInt32BE(20)).toBe(png.readUInt32BE(16));
});

test("different content gives a different symbol", () => {
  expect(qrPathData(encodeQr(URL))).not.toBe(qrPathData(encodeQr(`${URL}/de`)));
});

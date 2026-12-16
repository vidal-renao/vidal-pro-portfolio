import QRCode from "qrcode";

/** Light margin around the symbol, in modules. The QR standard asks for at least 4. */
export const QUIET_ZONE = 4;
const DARK = "#0b1220";
const LIGHT = "#ffffff";
/** Width of the PNG download, in pixels (the real width is the next whole multiple of the module size). */
const PNG_MIN_WIDTH = 1024;

export interface QrCode {
  /** Modules per side, without the quiet zone. */
  size: number;
  /** `dark[row][column]` is true for a dark module. */
  dark: boolean[][];
}

/** Encodes `text` with error correction level M (about 15 % recoverable), enough for print and screens. */
export function encodeQr(text: string): QrCode {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  const dark = Array.from({ length: modules.size }, (_, r) => Array.from({ length: modules.size }, (_, c) => Boolean(modules.get(r, c))));
  return { size: modules.size, dark };
}

/** SVG path that draws every dark module as a 1x1 square, offset by the quiet zone. */
export function qrPathData(qr: QrCode): string {
  let d = "";
  qr.dark.forEach((row, r) => row.forEach((isDark, c) => {
    if (isDark) d += `M${c + QUIET_ZONE} ${r + QUIET_ZONE}h1v1h-1z`;
  }));
  return d;
}

/** Side of the full drawing (symbol plus quiet zone) in modules: the viewBox of the SVG. */
export function qrViewSize(qr: QrCode): number {
  return qr.size + 2 * QUIET_ZONE;
}

/** Standalone SVG file: white background, dark modules, quiet zone included. Safe for print. */
export function qrSvgMarkup(text: string): string {
  const qr = encodeQr(text);
  const n = qrViewSize(qr);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="1024" height="1024" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="${LIGHT}"/><path fill="${DARK}" d="${qrPathData(qr)}"/></svg>`;
}

export function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** PNG download as a data URI, with a whole number of pixels per module so the edges stay sharp. */
export async function qrPngDataUri(text: string): Promise<string> {
  const scale = Math.ceil(PNG_MIN_WIDTH / qrViewSize(encodeQr(text)));
  return QRCode.toDataURL(text, { errorCorrectionLevel: "M", margin: QUIET_ZONE, scale, color: { dark: DARK, light: LIGHT } });
}

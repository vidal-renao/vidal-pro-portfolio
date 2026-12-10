import type { CvPhotoShape } from "./options";

export interface ShapedPhoto {
  data: Buffer;
  type: "png" | "jpg";
  /** Display size in pixels inside the Word document. */
  width: number;
  height: number;
}

const SIZE: Record<CvPhotoShape, { w: number; h: number }> = {
  circle: { w: 100, h: 100 },
  rect: { w: 100, h: 114 },
  framed: { w: 100, h: 114 },
};

/**
 * Crops the portrait to the chosen shape (circle, rounded rectangle, framed) as a PNG, like the print view.
 * `sharp` ships with Next.js but is not a declared dependency, so it is loaded lazily and the plain
 * JPEG is returned unchanged if it is unavailable: a Word file must never fail because of the photo.
 */
export async function shapePhoto(source: Buffer, shape: CvPhotoShape, accentHex: string): Promise<ShapedPhoto> {
  const { w, h } = SIZE[shape];
  const fallback: ShapedPhoto = { data: source, type: "jpg", width: w, height: h };
  try {
    const sharp = (await import("sharp")).default;
    const W = w * 3;
    const H = h * 3;
    const base = await sharp(source).resize(W, H, { fit: "cover", position: "attention" }).png().toBuffer();
    const mask =
      shape === "circle"
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><circle cx="${W / 2}" cy="${H / 2}" r="${W / 2}" fill="#fff"/></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="${shape === "rect" ? 24 : 6}" fill="#fff"/></svg>`;
    const layers: { input: Buffer; blend: "dest-in" | "over" }[] = [{ input: Buffer.from(mask), blend: "dest-in" }];
    if (shape === "framed") {
      const stroke = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="#${accentHex}" stroke-width="12"/></svg>`;
      layers.push({ input: Buffer.from(stroke), blend: "over" });
    }
    const data = await sharp(base).composite(layers).png().toBuffer();
    return { data, type: "png", width: w, height: h };
  } catch {
    return fallback;
  }
}

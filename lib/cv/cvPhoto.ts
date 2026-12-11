import { createElement } from "react";
import { ImageResponse } from "next/og";
import type { CvPhotoBorder, CvPhotoFocus, CvPhotoShape, CvPhotoTone } from "./options";
import { BORDER_PX } from "./photoStyle";

export interface ShapedPhoto {
  data: Buffer;
  type: "png" | "jpg";
  /** Display size in pixels inside the Word document. */
  width: number;
  height: number;
}

const SIZE: Record<CvPhotoShape, { w: number; h: number }> = {
  circle: { w: 100, h: 100 },
  rounded: { w: 100, h: 114 },
  square: { w: 100, h: 114 },
};

export interface PhotoShapeOptions {
  shape: CvPhotoShape;
  border: CvPhotoBorder;
  /** Border colour as #rrggbb. */
  borderColor: string;
  tone: CvPhotoTone;
  focus: CvPhotoFocus;
}

/** Grayscale copy of the portrait. `sharp` ships with Next.js; if it is missing the colour photo is used. */
async function toGrayscale(source: Buffer): Promise<Buffer> {
  try {
    const { default: sharp } = await import("sharp");
    return await sharp(source).grayscale().jpeg({ quality: 90 }).toBuffer();
  } catch {
    return source;
  }
}

/**
 * Crops the portrait to the chosen shape, border, colour tone and focus as a transparent PNG,
 * matching the print view. Uses `next/og` (bundled with Next.js, no native binary). If anything fails
 * the plain JPEG is returned: a Word file must never fail because of the photo.
 */
export async function shapePhoto(source: Buffer, opts: PhotoShapeOptions): Promise<ShapedPhoto> {
  const { w, h } = SIZE[opts.shape];
  const fallback: ShapedPhoto = { data: source, type: "jpg", width: w, height: h };
  try {
    const scale = 3;
    const W = w * scale;
    const H = h * scale;
    const image = opts.tone === "mono" ? await toGrayscale(source) : source;
    const src = `data:image/jpeg;base64,${image.toString("base64")}`;
    const px = BORDER_PX[opts.border] * scale;
    const frame = px === 0 ? "none" : `${px}px solid ${opts.borderColor}`;
    const radius = opts.shape === "circle" ? "50%" : opts.shape === "rounded" ? `${8 * scale}px` : `${2 * scale}px`;
    const position = opts.focus === "center" ? "50% 50%" : "50% 28%";
    const img = createElement("img", { src, width: W, height: H, style: { width: W, height: H, objectFit: "cover", objectPosition: position } });
    const box = createElement("div", { style: { display: "flex", width: W, height: H, borderRadius: radius, overflow: "hidden", border: frame } }, img);
    const res = new ImageResponse(box, { width: W, height: H });
    return { data: Buffer.from(await res.arrayBuffer()), type: "png", width: w, height: h };
  } catch (error) {
    console.error("cv-photo: shaping failed, using the plain JPEG", error instanceof Error ? error.message : String(error), `bytes=${source.length} head=${source.subarray(0, 8).toString("hex")}`);
    return fallback;
  }
}

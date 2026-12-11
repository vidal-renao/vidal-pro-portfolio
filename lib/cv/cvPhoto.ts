import { createElement } from "react";
import { ImageResponse } from "next/og";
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
 * Crops the portrait to the chosen shape (circle, rounded rectangle, framed) as a transparent PNG,
 * matching the print view. Uses `next/og` (bundled with Next.js, no native binary). If anything fails
 * the plain JPEG is returned: a Word file must never fail because of the photo.
 */
export async function shapePhoto(source: Buffer, shape: CvPhotoShape, accentHex: string): Promise<ShapedPhoto> {
  const { w, h } = SIZE[shape];
  const fallback: ShapedPhoto = { data: source, type: "jpg", width: w, height: h };
  try {
    const scale = 3;
    const W = w * scale;
    const H = h * scale;
    const src = `data:image/jpeg;base64,${source.toString("base64")}`;
    const frame = shape === "framed" ? `${6 * scale}px solid #${accentHex}` : "none";
    const radius = shape === "circle" ? "50%" : shape === "rect" ? `${8 * scale}px` : `${2 * scale}px`;
    const img = createElement("img", { src, width: W, height: H, style: { width: W, height: H, objectFit: "cover", objectPosition: "50% 28%" } });
    const box = createElement("div", { style: { display: "flex", width: W, height: H, borderRadius: radius, overflow: "hidden", border: frame } }, img);
    const res = new ImageResponse(box, { width: W, height: H });
    return { data: Buffer.from(await res.arrayBuffer()), type: "png", width: w, height: h };
  } catch (error) {
    console.error("cv-photo: shaping failed, using the plain JPEG", error instanceof Error ? error.message : String(error), `bytes=${source.length} head=${source.subarray(0, 8).toString("hex")}`);
    return fallback;
  }
}

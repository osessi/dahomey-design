/*
 * Turns what the pad holds (strokes, a typed name, an imported image) into a
 * SignatureValue: a cropped PNG, a standalone SVG and, for drawn signatures,
 * vector outlines that stamp-pdf draws as paths.
 */

import { getStroke, type StrokeOptions } from "perfect-freehand";
import type { SignatureValue } from "./sign-core";

/** One point of a stroke: x, y in the pad's units, pressure 0..1. */
export type InkPoint = [x: number, y: number, pressure: number];
export type InkStroke = { points: InkPoint[]; pen: boolean };

/** The pen's feel: thins with speed, tapers at the end, smooths the hand's tremor. */
export function strokeOptions(pen: boolean, size = 5.6): StrokeOptions {
  return {
    size,
    thinning: 0.62,
    smoothing: 0.56,
    streamline: 0.4,
    simulatePressure: !pen,
    easing: (t) => Math.sin((t * Math.PI) / 2),
    start: { taper: 4, cap: true },
    end: { taper: 16, cap: true },
  };
}

/** The outline polygon of a stroke. */
export function strokeOutline(stroke: InkStroke, size?: number): number[][] {
  return getStroke(stroke.points, { ...strokeOptions(stroke.pen, size), last: true });
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A closed SVG path through an outline, with quadratic curves between midpoints. */
export function outlineToPath(points: number[][], dx = 0, dy = 0): string {
  const n = points.length;
  if (n < 2) return "";
  const p = (i: number) => points[(i + n) % n];
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy];
  const start = mid(p(0), p(1));
  let d = `M${r2(start[0])} ${r2(start[1])}`;
  for (let i = 1; i <= n; i++) {
    const c = p(i);
    const m = mid(p(i), p(i + 1));
    d += `Q${r2(c[0] + dx)} ${r2(c[1] + dy)} ${r2(m[0])} ${r2(m[1])}`;
  }
  return `${d}Z`;
}

/** Total drawn length, in pad units: too short means a stray tap, not a signature. */
export function inkLength(strokes: InkStroke[]): number {
  let total = 0;
  for (const s of strokes) for (let i = 1; i < s.points.length; i++) total += Math.hypot(s.points[i][0] - s.points[i - 1][0], s.points[i][1] - s.points[i - 1][1]);
  return total;
}

function bounds(polys: number[][][]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const poly of polys)
    for (const [x, y] of poly) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  return { minX, minY, maxX, maxY };
}

function escapeXml(s: string) {
  return s.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);
}

function imageSvg(png: string, width: number, height: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><image href="${escapeXml(png)}" width="${width}" height="${height}"/></svg>`;
}

/** Drawn strokes to a cropped vector signature. `scale` sets the PNG's resolution. */
export function exportDrawn(strokes: InkStroke[], ink: string, scale = 3): SignatureValue | null {
  const polys = strokes.map((s) => strokeOutline(s)).filter((p) => p.length > 2);
  if (polys.length === 0) return null;
  const pad = 6;
  const b = bounds(polys);
  const width = Math.ceil(b.maxX - b.minX + pad * 2);
  const height = Math.ceil(b.maxY - b.minY + pad * 2);
  const dx = pad - b.minX;
  const dy = pad - b.minY;
  const paths = polys.map((poly) => outlineToPath(poly, dx, dy));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><g fill="${ink}">${paths.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`;
  let png = "";
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(scale, scale);
      ctx.fillStyle = ink;
      for (const d of paths) ctx.fill(new Path2D(d));
      png = canvas.toDataURL("image/png");
    }
  }
  return { mode: "draw", png, svg, width, height, ink, paths };
}

/** The tight box of the non-transparent pixels of a canvas. */
function alphaBounds(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
  return maxX < 0 ? null : { minX, minY, maxX, maxY };
}

/** Copies the inked part of a canvas, with a margin, as a PNG and its CSS-pixel size. */
function cropCanvas(source: HTMLCanvasElement, scale: number) {
  const ctx = source.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const b = alphaBounds(ctx, source.width, source.height);
  if (!b) return null;
  const pad = Math.round(6 * scale);
  const x = Math.max(0, b.minX - pad);
  const y = Math.max(0, b.minY - pad);
  const w = Math.min(source.width, b.maxX + pad + 1) - x;
  const h = Math.min(source.height, b.maxY + pad + 1) - y;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  out.getContext("2d")!.drawImage(source, x, y, w, h, 0, 0, w, h);
  return { png: out.toDataURL("image/png"), width: Math.round(w / scale), height: Math.round(h / scale) };
}

/** A typed name in a handwriting font. `font` is a resolved CSS font-family. */
export async function exportTyped(text: string, font: string, ink: string, scale = 3): Promise<SignatureValue | null> {
  const name = text.trim();
  if (!name || typeof document === "undefined") return null;
  const size = 72;
  try {
    await document.fonts?.load(`${size}px ${font}`, name);
  } catch {
    // The fallback font still writes the name.
  }
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = `${size}px ${font}`;
  const metrics = probe.measureText(name);
  const width = Math.ceil(metrics.width + size);
  const height = Math.ceil(size * 2);
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(scale, scale);
  ctx.font = `${size}px ${font}`;
  ctx.fillStyle = ink;
  ctx.textBaseline = "middle";
  ctx.fillText(name, size / 2, height / 2);
  const crop = cropCanvas(canvas, scale);
  if (!crop) return null;
  return { mode: "type", png: crop.png, svg: imageSvg(crop.png, crop.width, crop.height), width: crop.width, height: crop.height, ink, text: name };
}

/** Loads an image file as a data URL. */
export function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * An imported picture of a signature, cropped to its ink. With `removeWhite`, a paper
 * background turns transparent (light pixels fade out), so it sits on the document.
 */
export async function exportImage(dataUrl: string, removeWhite: boolean, maxSide = 1200): Promise<SignatureValue | null> {
  if (typeof document === "undefined") return null;
  const img = new Image();
  img.decoding = "async";
  img.src = dataUrl;
  await img.decode();
  const ratio = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 600) * ratio));
  const h = Math.max(1, Math.round((img.naturalHeight || 240) * ratio));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  if (removeWhite) {
    const image = ctx.getImageData(0, 0, w, h);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      // Fully clear above 0.9, fade between 0.72 and 0.9 so edges stay smooth.
      const keep = lum >= 0.9 ? 0 : lum <= 0.72 ? 1 : (0.9 - lum) / 0.18;
      d[i + 3] = Math.round(d[i + 3] * keep);
    }
    ctx.putImageData(image, 0, 0);
  }
  const scale = Math.max(1, Math.min(3, w / 400));
  const crop = cropCanvas(canvas, scale);
  if (!crop) return null;
  return { mode: "upload", png: crop.png, svg: imageSvg(crop.png, crop.width, crop.height), width: crop.width, height: crop.height, ink: "#000000" };
}

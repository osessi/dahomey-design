import { recolorSvg } from "./export";
import type { IlluIndexEntry } from "./types";

/*
 * Browser side of the illustration page: the cleaned files (fetched once), the
 * theme's accent as hex, recoloured copies and the downloads.
 */

const texts = new Map<string, Promise<string>>();

/** Text of one cleaned file, fetched once per visit. */
export function fetchIlluSvg(file: string): Promise<string> {
  if (!/^[a-z0-9-]+$/.test(file)) return Promise.reject(new Error("bad file name"));
  let text = texts.get(file);
  if (!text) {
    text = fetch(`/illustrations/data/svg/${file}.svg`).then((r) => {
      if (!r.ok) throw new Error(`${file}: ${r.status}`);
      return r.text();
    });
    text.catch(() => texts.delete(file));
    texts.set(file, text);
  }
  return text;
}

/** A CSS colour as #rrggbb, through a canvas. */
function toHex(value: string, fallback: string): string {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx || !value.trim()) return fallback;
  ctx.fillStyle = fallback;
  ctx.fillStyle = value.trim();
  const out = String(ctx.fillStyle);
  return out.startsWith("#") ? out : fallback;
}

/** The theme's accent and a darker shade of it, as hex (what a copied file is painted with). */
export function themeAccent(): { accent: string; shade: string } {
  const accent = toHex(getComputedStyle(document.documentElement).getPropertyValue("--primary"), "#c4521a");
  const n = Number.parseInt(accent.slice(1), 16);
  const dark = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(c * 0.78).toString(16).padStart(2, "0"));
  return { accent, shade: `#${dark.join("")}` };
}

/** The file as shown: the original, or with its accent in the theme's colour. */
export function shownSvg(entry: Pick<IlluIndexEntry, "accents">, svg: string, themed: boolean): string {
  if (!themed || !entry.accents?.length) return svg;
  const { accent, shade } = themeAccent();
  return recolorSvg(svg, entry.accents, accent, shade);
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSvg(svg: string, name: string) {
  save(new Blob([svg], { type: "image/svg+xml" }), `${name}.svg`);
}

/** The drawing as a PNG, `width` pixels wide, transparent around the art. Resolves to whether a file was saved. */
export async function downloadPng(svg: string, name: string, ratio: number, width = 1600): Promise<boolean> {
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.round(width / ratio);
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return false;
    save(blob, `${name}.png`);
    return true;
  } finally {
    URL.revokeObjectURL(url);
  }
}

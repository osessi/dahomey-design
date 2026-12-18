import { installCommand, type PackageManager } from "@/lib/site/install";
import { SHAPE_TOKENS, shapeColor, type ShapeArtOptions, type ShapeArtPaint } from "@/registry/dahomey/ui/shape-art/shape-art";

/** The registry item the studio installs. */
export const SHAPE_ITEM = "shape-art";

export const shapeInstall = (pm: PackageManager = "pnpm", options: { url?: boolean } = {}) => installCommand(pm, SHAPE_ITEM, options);

/** #rrggbb from a hex colour, or null. */
export function parseHex(value: string): [number, number, number] | null {
  const v = value.trim();
  const m = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(v);
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

const toHexString = (rgb: readonly number[]) => `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("")}`;

/** `a` mixed with `b`, `share` of `a` (0 to 1), in sRGB: what CSS color-mix(in srgb) gives. */
export function mixHex(a: string, b: string, share: number): string {
  const x = parseHex(a);
  const y = parseHex(b);
  if (!x || !y) return a;
  return toHexString(x.map((c, i) => c * share + y[i] * (1 - share)));
}

/** Any CSS colour as #rrggbb, through a canvas (browser only). */
function toHex(value: string, fallback: string): string {
  const v = value.trim();
  if (!v) return fallback;
  if (parseHex(v)) return toHexString(parseHex(v)!);
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return fallback;
  ctx.fillStyle = fallback;
  ctx.fillStyle = v;
  const out = String(ctx.fillStyle);
  return out.startsWith("#") ? out : fallback;
}

/** The page's colours for the options, resolved to hex: what a copied or downloaded file is painted with. */
export function resolvePaint(color: ShapeArtOptions["color"]): ShapeArtPaint {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => toHex(css.getPropertyValue(name), fallback);
  const paint = shapeColor(color);
  const token = Object.entries(SHAPE_TOKENS).find(([, v]) => v === paint);
  const face = token ? read(`--${token[0]}`, "#c4521a") : toHex(paint, "#c4521a");
  const background = read("--background", "#0d0e0b");
  return { face, shadow: mixHex(face, background, 0.38), echo: read("--foreground", "#f5f6f0") };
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

export const downloadSvg = (svg: string, name: string) => save(new Blob([svg], { type: "image/svg+xml" }), `${name}.svg`);

/** Rasterises the SVG on a transparent background at `size` pixels and downloads it. Resolves to whether a file was saved. */
export async function downloadPng(svg: string, name: string, size = 1024): Promise<boolean> {
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, size, size);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return false;
    save(blob, `${name}.png`);
    return true;
  } finally {
    URL.revokeObjectURL(url);
  }
}

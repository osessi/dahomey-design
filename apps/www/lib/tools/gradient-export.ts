/*
 * The gradient studio's exports: a PNG painted on a canvas exactly as the CSS draws it (line,
 * ellipse and cone geometry of the CSS spec), and a JSON file.
 */
import { gradientToJson, normalizeGradient, smoothStops, type Gradient } from "@/registry/dahomey/ui/lumieres/gradient-core";
import { renderMeshStill, type MeshSettings } from "@/registry/dahomey/ui/lumieres/mesh-gradient-gl";

/**
 * The start and end of a CSS linear-gradient line for an angle (0deg = to top) in a w×h box: the
 * line runs through the centre, long enough that the corners get the first and last colours.
 */
export function linearEndpoints(angle: number, w: number, h: number): [number, number, number, number] {
  const a = (angle * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
  const cx = w / 2;
  const cy = h / 2;
  return [cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half];
}

/** Radii of a CSS radial gradient sized farthest-corner (the default) from a centre. */
export function farthestCorner(shape: "circle" | "ellipse", cx: number, cy: number, w: number, h: number): [number, number] {
  const fx = Math.max(cx, w - cx);
  const fy = Math.max(cy, h - cy);
  if (shape === "circle") {
    const r = Math.hypot(fx, fy);
    return [r, r];
  }
  // The ellipse keeps the farthest-side ratio and passes through the farthest corner.
  return [fx * Math.SQRT2, fy * Math.SQRT2];
}

/** Paints a linear, radial or conic gradient on a 2D canvas. */
export function paintGradient(ctx: CanvasRenderingContext2D, input: Gradient, w: number, h: number): boolean {
  const g = normalizeGradient(input);
  const stops = smoothStops(g.stops);
  let paint: CanvasGradient | null = null;
  ctx.save();
  if (g.kind === "linear") {
    const [x0, y0, x1, y1] = linearEndpoints(g.angle, w, h);
    paint = ctx.createLinearGradient(x0, y0, x1, y1);
  } else if (g.kind === "radial") {
    const cx = (g.center.x / 100) * w;
    const cy = (g.center.y / 100) * h;
    const [rx, ry] = farthestCorner(g.shape, cx, cy, w, h);
    // An ellipse is a circle scaled on y.
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    paint = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  } else if (g.kind === "conic") {
    if (typeof ctx.createConicGradient !== "function") {
      ctx.restore();
      return false;
    }
    paint = ctx.createConicGradient(((g.angle - 90) * Math.PI) / 180, (g.center.x / 100) * w, (g.center.y / 100) * h);
  }
  if (!paint) {
    ctx.restore();
    return false;
  }
  for (const s of stops) paint.addColorStop(s.at / 100, s.color);
  ctx.fillStyle = paint;
  if (g.kind === "radial") {
    // Back in the scaled space: cover the whole box.
    const cx = (g.center.x / 100) * w;
    const cy = (g.center.y / 100) * h;
    const [rx, ry] = farthestCorner(g.shape, cx, cy, w, h);
    const k = ry / rx;
    ctx.fillRect(-cx, -cy / k, w, h / k);
  } else ctx.fillRect(0, 0, w, h);
  ctx.restore();
  return true;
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

/** A file name from a gradient name: « Aube de Cotonou » → degrade-aube-de-cotonou. */
export function exportName(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `degrade-${slug || "dahomey"}`;
}

/** Downloads the gradient as a PNG (mesh through WebGL). Resolves to whether a file was saved. */
export async function downloadGradientPng(g: Gradient, mesh: Omit<MeshSettings, "colors" | "points">, name: string, w = 2400, h = 1500): Promise<boolean> {
  let canvas: HTMLCanvasElement;
  if (g.kind === "mesh") {
    canvas = renderMeshStill({ ...mesh, colors: g.points.map((p) => p.color), points: g.points.map(({ x, y }) => ({ x, y })) }, w, h, mesh.seed * 3.7);
  } else {
    canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx || !paintGradient(ctx, g, w, h)) return false;
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return false;
  save(blob, `${exportName(name)}.png`);
  return true;
}

export function downloadGradientJson(g: Gradient, name: string) {
  save(new Blob([gradientToJson(g, name)], { type: "application/json" }), `${exportName(name)}.json`);
}

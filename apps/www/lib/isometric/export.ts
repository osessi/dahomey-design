import { installCommand as install, type PackageManager } from "@/lib/site/install";
import { componentName, parseHex, type Palette } from "@/registry/dahomey/ui/isometric/engine";
import type { Figure } from "@/registry/dahomey/ui/isometric/types";

/** The registry item of a figure, e.g. `iso-server-rack`. */
export const itemName = (figure: Pick<Figure, "slug">) => `iso-${figure.slug}`;

/**
 * `pnpm dlx shadcn@latest add @dahomey/iso-server-rack`, or with `url` the item's full URL,
 * which works in any shadcn project without declaring the registry.
 */
export const installCommand = (figure: Pick<Figure, "slug">, pm: PackageManager = "pnpm", options: { url?: boolean } = {}) =>
  install(pm, itemName(figure), options);

/** How the installed figure is used, with the engine's component. */
export function usageSnippet(figure: Pick<Figure, "slug">, variant = "stroke"): string {
  const id = figure.slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  return [
    'import { Isometric } from "@/components/dahomey/isometric/isometric"',
    `import ${id} from "@/components/dahomey/isometric/figures/${figure.slug}"`,
    "",
    `export function ${componentName(figure)}Demo() {`,
    `  return <Isometric figure={${id}} variant="${variant}" className="w-full max-w-md" />`,
    "}",
  ].join("\n");
}

/** Any CSS colour as #rrggbb, through a canvas (browser only). Falls back to `fallback`. */
function toHex(value: string, fallback: string): string {
  const v = value.trim();
  if (!v) return fallback;
  if (parseHex(v)) return v.length === 4 ? "#" + v.slice(1).replace(/./g, (c) => c + c) : v;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return fallback;
  ctx.fillStyle = fallback;
  ctx.fillStyle = v;
  const out = String(ctx.fillStyle);
  return out.startsWith("#") ? out : fallback;
}

/** The page's current colours, as hex: what a copied or downloaded SVG is painted with. */
export function currentPalette(accent?: string): Palette {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => toHex(css.getPropertyValue(name), fallback);
  return {
    paper: read("--background", "#0d0e0b"),
    ink: read("--foreground", "#f5f6f0"),
    accent: accent ? toHex(accent, "#c4521a") : read("--primary", "#c4521a"),
    tone: read("--brand-2", "#6f60e6"),
  };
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

/**
 * Rasterises the SVG at `scale` (2 → 800 × 640) on an opaque `background` and downloads it
 * as PNG. Resolves to whether a file was saved.
 */
export async function downloadPng(svg: string, name: string, background: string, scale = 2): Promise<boolean> {
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 400 * scale;
    canvas.height = 320 * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return false;
    save(blob, `${name}.png`);
    return true;
  } finally {
    URL.revokeObjectURL(url);
  }
}

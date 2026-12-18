import { addPrefix, itemUrl, type PackageManager } from "@/lib/site/install";
import { mapExportName, mapItemName } from "./module";

/* What the map catalogue copies, downloads and installs. Browser only, except the snippets. */

/** `pnpm dlx shadcn@latest add @dahomey/map-bj @dahomey/map`, or by URL without declaring the registry. */
export function mapInstallCommand(id: string, options: { url?: boolean; pm?: PackageManager } = {}): string {
  const names = [mapItemName(id), "map"];
  return `${addPrefix(options.pm ?? "pnpm")} ${names.map((n) => (options.url ? itemUrl(n) : `@dahomey/${n}`)).join(" ")}`;
}

/** How an installed map is drawn. */
export function mapUsage(id: string, name: string): string {
  const data = mapExportName(id);
  const component = `${data.replace(/^map/, "")}Map`;
  return [
    'import { Map } from "@/components/dahomey/maps/map";',
    `import { ${data} } from "@/components/dahomey/maps/data/${id}";`,
    "",
    `/** ${name.replace(/\*\//g, "")} */`,
    `export function ${component}() {`,
    `  return <Map data={${data}} />;`,
    "}",
    "",
  ].join("\n");
}

/** A CSS colour (var(), color-mix, oklab…) as #rrggbb or rgba(), read from a painted pixel. */
function resolveColor(value: string, ctx: CanvasRenderingContext2D | null): string {
  if (!ctx || !value || value === "none" || value === "transparent") return value || "none";
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "#000";
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  if (a === 0) return "none";
  const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  return a === 255 ? hex : `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`;
}

const KEEP = new Set(["d", "cx", "cy", "r", "x", "y", "transform", "viewBox", "fill", "stroke", "stroke-width", "stroke-linejoin", "stroke-linecap", "fill-opacity", "stroke-opacity", "font-size", "text-anchor", "dominant-baseline", "font-weight", "xmlns", "visibility"]);

/**
 * A standalone copy of a drawn map: theme colours resolved to plain colours,
 * interaction and accessibility attributes removed, the zoom kept as drawn.
 */
export function svgSnapshot(svg: SVGSVGElement): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const live = [svg, ...svg.querySelectorAll("*")];
  const copies = [clone, ...clone.querySelectorAll("*")];
  live.forEach((el, i) => {
    const copy = copies[i];
    const css = getComputedStyle(el);
    for (const name of [...copy.getAttributeNames()]) if (!KEEP.has(name)) copy.removeAttribute(name);
    if (el instanceof SVGGraphicsElement && el.tagName !== "g" && el.tagName !== "svg") {
      copy.setAttribute("fill", resolveColor(css.fill, ctx));
      const stroke = resolveColor(css.stroke, ctx);
      if (stroke !== "none") copy.setAttribute("stroke", stroke);
      else copy.removeAttribute("stroke");
      if (css.strokeWidth && stroke !== "none") copy.setAttribute("stroke-width", css.strokeWidth.replace("px", ""));
    }
    if (el.tagName === "text") copy.setAttribute("font-family", "Geist, Inter, system-ui, sans-serif");
    // The non-scaling borders keep their screen width in the copy.
    if (el.getAttribute("vector-effect") === "non-scaling-stroke") copy.setAttribute("vector-effect", "non-scaling-stroke");
  });
  for (const el of clone.querySelectorAll("[visibility=hidden], animate")) el.remove();
  const [, , w, h] = (svg.getAttribute("viewBox") ?? "0 0 1000 1000").split(/\s+/).map(Number);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  return new XMLSerializer().serializeToString(clone);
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

/** The page background as a plain colour, for PNG exports. */
export function pageBackground(): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  return resolveColor(getComputedStyle(document.body).backgroundColor, canvas.getContext("2d", { willReadFrequently: true })) || "#0d0e0b";
}

/** Rasterises the SVG at `scale` on an opaque background and downloads it as PNG. Resolves to whether a file was saved. */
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
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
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

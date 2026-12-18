import { type DuReading, signToPattern } from "@/lib/fa";
import { installCommand } from "@/lib/site/install";
import { faSignToSvg } from "@/registry/dahomey/ui/fa-sign";

/** The registry item that draws any of the 256 signs. */
export const FA_SIGN_ITEM = "fa-sign";

/** `pnpm dlx shadcn@latest add @dahomey/fa-sign`, or by the item's full URL. */
export const faInstallCommand = (options: { url?: boolean } = {}) => installCommand("pnpm", FA_SIGN_ITEM, options);

/** A file and component name for a sign: "gbe-yeku", "GbeYeku". */
export function slugOf(sign: Pick<DuReading, "name">): string {
  return sign.name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

export function componentOf(sign: Pick<DuReading, "name">): string {
  return slugOf(sign)
    .split("-")
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join("");
}

/** How to draw the sign once `fa-sign` is installed: by name, or by pattern. */
export function usageSnippet(sign: Pick<DuReading, "name" | "marks">): string {
  return [
    'import { FaSign } from "@/components/dahomey/fa-sign"',
    "",
    `<FaSign name="${sign.name}" size="lg" label="${sign.name}" />`,
    `<FaSign pattern="${signToPattern(sign.marks)}" />`,
  ].join("\n");
}

/** A self-contained React component that draws the sign, no install needed. */
export function toReact(sign: Pick<DuReading, "name" | "marks">): string {
  const svg = faSignToSvg(sign.marks, { title: sign.name, scale: 4 })
    .replace(/ role="img" aria-label="([^"]*)"/, ' role="img" aria-label="$1" {...props}')
    .replace(/^<svg /, "<svg ")
    .replace(/></g, ">\n    <")
    .replace(/\n {4}<\/svg>$/, "\n  </svg>");
  return [
    `/** ${sign.name}: a sign of Fa, right column read first. */`,
    `export function ${componentOf(sign)}(props: React.ComponentProps<"svg">) {`,
    "  return (",
    `    ${svg.replace(/\n/g, "\n  ")}`,
    "  )",
    "}",
  ].join("\n");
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
 * Rasterises the sign on an opaque `background`, with a margin, and downloads
 * it as PNG (1080 px wide). Resolves to whether a file was saved.
 */
export async function downloadPng(sign: Pick<DuReading, "name" | "marks">, color: string, background: string): Promise<boolean> {
  const svg = faSignToSvg(sign.marks, { color, background, padding: 6, scale: 1080 / 35, title: sign.name });
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = Math.round((1080 * 26) / 35);
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return false;
    save(blob, `${slugOf(sign)}.png`);
    return true;
  } finally {
    URL.revokeObjectURL(url);
  }
}

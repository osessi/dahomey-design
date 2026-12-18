import { installCommand as install, type PackageManager } from "@/lib/site/install";
import type { Model3DPreset } from "@/registry/dahomey/ui/model-3d/motion";

/** Sizes of the PNG downloads, rendered from the live scene. */
export const PNG_SIZES = [512, 1024, 2048] as const;

/** `fa-sign` -> `FaSign3D`, as three/registry.mjs names the components. */
export const componentName = (slug: string) => slug.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase()) + "3D";

export const itemName = (slug: string) => `3d-${slug}`;

export function installCommand(slug: string, pm: PackageManager = "pnpm", options: { url?: boolean } = {}) {
  return install(pm, itemName(slug), options);
}

/** The React code for one model in a look. */
export function usageSnippet(slug: string, preset: Model3DPreset): string {
  const name = componentName(slug);
  const props = preset === "auto" ? "" : ` preset="${preset}"`;
  return `import { ${name} } from "@/components/dahomey/3d/${slug}";\n\nexport function Hero() {\n  return <${name} size={320}${props} />;\n}\n`;
}

/** Saves a blob as a file. */
export function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

import { readFile } from "node:fs/promises";
import path from "node:path";
import registry from "@/registry.json";
import { consumerSource, targetPath } from "./consumer-paths";
import { highlightLines } from "./highlight";
import type { SourceFile } from "./install-tabs";

type RegistryItem = (typeof registry.items)[number] & { dependencies?: string[] };

// Read at build time only (the pages are static): no need to trace the files into the server bundle.
const read = (file: string) => readFile(path.join(/* turbopackIgnore: true */ process.cwd(), file), "utf8");

function registryItem(name: string): RegistryItem | undefined {
  return registry.items.find((item) => item.name === name);
}

/**
 * The item's files, main file first (the one named after the item), as `shadcn add` writes them:
 * `target` is the path in the project and the imports use the project's aliases.
 */
export async function itemFiles(name: string): Promise<(SourceFile & { path: string })[]> {
  const item = registryItem(name);
  if (!item) return [];
  const files = await Promise.all(
    item.files.map(async ({ path: file }) => {
      const content = consumerSource(await read(file));
      const base = path.basename(file);
      return { path: file, target: targetPath(file), name: base, content, lines: highlightLines(content, base) };
    }),
  );
  const main = (f: { name: string }) => f.name.replace(/\.\w+$/, "") === name;
  return [...files.filter(main), ...files.filter((f) => !main(f))];
}

/** Source of the item's demo, from registry/dahomey/examples, with the project's import paths. */
export async function demoSource(name: string) {
  const file = `${name}-demo.tsx`;
  const content = consumerSource(await read(`registry/dahomey/examples/${file}`));
  return { file, content, lines: highlightLines(content, file) };
}

/** Technologies of an item, from its npm dependencies. */
export function itemStack(name: string, extra: string[] = []): string[] {
  const deps = registryItem(name)?.dependencies ?? [];
  const stack = ["React 19", "Tailwind v4"];
  if (deps.includes("@base-ui/react") && !extra.includes("Base UI")) stack.push("Base UI");
  for (const tech of extra) if (!stack.includes(tech)) stack.push(tech);
  stack.push("Compatible shadcn");
  return stack;
}

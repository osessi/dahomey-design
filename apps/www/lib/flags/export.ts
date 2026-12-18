import { commentText } from "@/lib/icons/export";
import { installCommand, itemUrl, SITE_URL, type PackageManager } from "@/lib/site/install";
import type { FlagData, FlagShape } from "@/registry/dahomey/ui/flag";
import type { FlagEntry, FlagFile, FlagIndex, FlagSourceId } from "./types";

/* What the flag page copies and installs: one data module per flag, drawn by <Flag>. */

export const flagItemName = (id: string) => `flag-${id}`;

/** "us-tx" → "flagUsTx". */
export const flagExportName = (id: string) => `flag${id.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())}`;

export function flagInstallCommand(id: string, options: { url?: boolean; pm?: PackageManager } = {}): string {
  return installCommand(options.pm ?? "pnpm", flagItemName(id), { url: options.url });
}

export function flagUsage(id: string, shape: FlagShape = "rect"): string {
  return [
    `import "@/components/dahomey/flags/${id}";`,
    `import { Flag } from "@/components/dahomey/flag";`,
    "",
    `<Flag code="${id}"${shape === "rect" ? "" : ` shape="${shape}"`} size={32} />`,
  ].join("\n");
}

/** The inside and viewBox of a cleaned file. */
export function drawingOf(svg: string): { viewBox: string; body: string } {
  const open = svg.indexOf(">");
  const viewBox = /\sviewBox="([^"]+)"/.exec(svg.slice(0, open))?.[1];
  if (!viewBox || !svg.startsWith("<svg") || !svg.endsWith("</svg>")) throw new Error("not a cleaned svg");
  return { viewBox, body: svg.slice(open + 1, -"</svg>".length) };
}

/** Flag data from its cleaned files. */
export function flagData(entry: FlagEntry, read: (file: FlagFile) => string | null): FlagData {
  const data: FlagData = { id: entry.id, name: entry.fr, en: entry.en };
  for (const file of ["rect", "square", "circle"] as const) {
    if (!entry.shapes[file]) continue;
    const svg = read(file);
    if (!svg) throw new Error(`missing ${entry.id} ${file}`);
    data[file] = drawingOf(svg);
  }
  return data;
}

const LICENCE_URL: Record<FlagSourceId, string | null> = {
  "flag-icons": "/licenses/flags/flag-icons.txt",
  "circle-flags": "/licenses/flags/circle-flags.txt",
  commons: null,
  dahomey: null,
};

/** Where each drawing comes from, with its licence: comment-safe lines. */
export function flagNotice(index: Pick<FlagIndex, "sources">, entry: FlagEntry): string[] {
  const lines = [commentText(`${entry.fr} (${entry.en}), flag ${entry.alpha2 ?? entry.id}.`)];
  const bySource = new Map<FlagSourceId, FlagFile[]>();
  for (const [file, source] of Object.entries(entry.shapes) as [FlagFile, FlagSourceId][]) bySource.set(source, [...(bySource.get(source) ?? []), file]);
  for (const [id, files] of bySource) {
    const source = index.sources.find((s) => s.id === id)!;
    const what = files.join(" and ");
    if (id === "commons" && entry.commons) {
      lines.push(commentText(`${what}: ${entry.commons.file}, Wikimedia Commons, ${entry.commons.license}${entry.commons.author ? `, by ${entry.commons.author}` : ""}.`));
      lines.push(commentText(entry.commons.page));
    } else if (id === "dahomey") {
      lines.push(commentText(`${what}: drawn for Dahomey Design (MIT).`));
    } else {
      lines.push(commentText(`${what}: ${source.name} ${source.version ?? ""} (${source.license}), ${source.copyright ?? ""}, ${source.url}`));
      if (LICENCE_URL[id]) lines.push(commentText(`Licence: ${SITE_URL}${LICENCE_URL[id]}`));
    }
  }
  return lines.filter(Boolean);
}

export function flagModuleSource(index: Pick<FlagIndex, "sources">, entry: FlagEntry, data: FlagData): string {
  const name = flagExportName(entry.id);
  return [
    `import { defineFlag } from "@/components/dahomey/flag";`,
    "",
    "/*",
    ...flagNotice(index, entry).map((l) => ` * ${l}`),
    " */",
    `export const ${name} = defineFlag(${JSON.stringify(data)});`,
    "",
    `export default ${name};`,
    "",
  ].join("\n");
}

export function flagRegistryItem(index: Pick<FlagIndex, "sources">, entry: FlagEntry, read: (file: FlagFile) => string | null) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)) throw new Error(`invalid flag id: ${entry.id}`);
  const data = flagData(entry, read);
  const licences = [...new Set(Object.values(entry.shapes).map((s) => index.sources.find((x) => x.id === s)?.license))].join(", ");
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: flagItemName(entry.id),
    type: "registry:ui",
    title: `${entry.en} flag`,
    description: `The flag of ${entry.en} (${entry.fr}) for the Dahomey <Flag> component: 4:3, square, circle, rounded or waving.`,
    registryDependencies: [itemUrl("flag")],
    files: [
      {
        path: `registry/dahomey/flags/${entry.id}.ts`,
        type: "registry:ui",
        target: `@components/dahomey/flags/${entry.id}.ts`,
        content: flagModuleSource(index, entry, data),
      },
    ],
    meta: {
      code: entry.id,
      ...(entry.alpha2 ? { alpha2: entry.alpha2 } : {}),
      ...(entry.alpha3 ? { alpha3: entry.alpha3, numeric: entry.numeric } : {}),
      sources: [...new Set(Object.values(entry.shapes))],
      ...(entry.commons ? { commons: entry.commons.page } : {}),
      license: licences,
      pro: false,
    },
  };
}

import { commentText } from "@/lib/icons/export";
import { hasIds, parseSvg, toJsx } from "@/lib/logos/svg-jsx";
import { installCommand, SITE_URL, type PackageManager } from "@/lib/site/install";
import { fileOf, itemNameOf, LIBRARIES, type IlluIndexEntry } from "./types";

/*
 * What the illustration page copies and installs: the illustrator's drawing,
 * unchanged, as a standalone SVG or React component. Art with one accent colour
 * (Open Doodles) can hand that colour to the theme; nothing else is altered.
 */

type Entry = Pick<IlluIndexEntry, "lib" | "slug" | "title" | "accents" | "file">;

/** "open-peeps-buste-10" → "OpenPeepsBuste10". */
export function componentName(entry: Pick<IlluIndexEntry, "lib" | "slug">): string {
  return fileOf(entry).replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
}

export const illuInstallCommand = (entry: Pick<IlluIndexEntry, "lib" | "slug">, options: { url?: boolean; pm?: PackageManager } = {}) =>
  installCommand(options.pm ?? "pnpm", itemNameOf(entry), { url: options.url });

export const illuFileUrl = (entry: Pick<IlluIndexEntry, "file">) => `${SITE_URL}/illustrations/data/svg/${entry.file}.svg`;

/** How to use the installed component. */
export function illuUsage(entry: Entry): string {
  const name = componentName(entry);
  return [
    `import { ${name} } from "@/components/dahomey/illustrations/${entry.lib}/${entry.slug}";`,
    "",
    `<${name} className="h-auto w-full max-w-md" />`,
    ...(entry.accents?.length ? [`<${name} accent="var(--primary)" className="h-auto w-full max-w-md" />`] : []),
  ].join("\n");
}

/** Every accent of the drawing replaced by `accent`, its darker shade by a mix of it (for a copied SVG in theme colours). */
export function recolorSvg(svg: string, accents: string[] | undefined, accent: string, shade: string): string {
  if (!accents?.length) return svg;
  const [main, ...shades] = accents;
  let out = svg.replace(new RegExp(main, "gi"), accent);
  for (const s of shades) out = out.replace(new RegExp(s, "gi"), shade);
  return out;
}

/** The credit lines, safe inside a comment. */
export function illuNotice(entry: Entry): string[] {
  const lib = LIBRARIES[entry.lib];
  return [
    commentText(`${entry.title}, from ${lib.name} by ${lib.author} (${lib.homepage}).`),
    commentText(`Licence: ${lib.licence} (${lib.licenceUrl}). Original drawing, unchanged.`),
    ...(lib.licence === "MIT" ? [commentText(`MIT License, Copyright (c) 2013-2021 ${lib.author}. The permission notice of the licence above applies to this drawing.`)] : []),
  ];
}

/** Source of the file the registry item installs. */
export function illuModuleSource(entry: Entry, svg: string): string {
  const name = componentName(entry);
  const tree = parseSvg(svg);
  const ids = hasIds(tree);
  let jsx = toJsx(tree, 2, { ids: ids ? { prefix: `il-${entry.file}-` } : undefined, rootExtra: ` role="img" aria-label={title} {...props}` });
  const accents = entry.accents ?? [];
  if (accents.length) {
    const [main, ...shades] = accents;
    const swap = (hex: string, expr: string) => {
      jsx = jsx.replace(new RegExp(`="${hex}"`, "gi"), `={${expr}}`).replace(new RegExp(`"${hex}"`, "gi"), expr);
    };
    swap(main, "fill1");
    for (const s of shades) swap(s, "fill2");
  }
  const props = accents.length
    ? [
        "  /** The accent colour; the illustrator's own by default. `var(--primary)` follows the theme. */",
        "  accent?: string;",
      ]
    : [];
  return [
    ...(ids ? ['"use client";', ""] : []),
    `import ${ids ? "{ useId, type SVGProps }" : "type { SVGProps }"} from "react";`,
    "",
    "/*",
    ...illuNotice(entry).map((l) => ` * ${l}`),
    " */",
    "",
    `export type ${name}Props = SVGProps<SVGSVGElement> & {`,
    "  /** Accessible name; the illustration's title by default. */",
    "  title?: string;",
    ...props,
    "};",
    "",
    `export function ${name}({ title = ${JSON.stringify(entry.title)}, ${accents.length ? "accent, " : ""}...props }: ${name}Props) {`,
    ...(ids ? ['  const uid = `il${useId().replace(/[^a-zA-Z0-9]/g, "")}-`;'] : []),
    ...(accents.length
      ? [
          `  const fill1 = accent ?? ${JSON.stringify(accents[0])};`,
          ...(accents.length > 1 ? [`  const fill2 = accent ? \`color-mix(in oklab, \${accent} 78%, black)\` : ${JSON.stringify(accents[1])};`] : []),
        ]
      : []),
    "  return (",
    jsx,
    "  );",
    "}",
    "",
  ].join("\n");
}

/** The shadcn registry item of one illustration. */
export function illuRegistryItem(entry: IlluIndexEntry, svg: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) throw new Error(`invalid slug: ${entry.slug}`);
  const lib = LIBRARIES[entry.lib];
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: itemNameOf(entry),
    type: "registry:ui",
    title: `${entry.title} (${lib.name})`,
    description: `${entry.title}: an illustration by ${lib.author} from ${lib.name}, as drawn, as a React component${
      entry.accents?.length ? " whose accent colour can follow the theme" : ""
    }. ${lib.licence}.`,
    files: [
      {
        path: `registry/dahomey/illustrations/${entry.lib}/${entry.slug}.tsx`,
        type: "registry:ui",
        target: `@components/dahomey/illustrations/${entry.lib}/${entry.slug}.tsx`,
        content: illuModuleSource(entry, svg),
      },
    ],
    meta: { library: lib.name, author: lib.author, homepage: lib.homepage, license: lib.licence, pro: false },
  };
}

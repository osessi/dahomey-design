import { commentText } from "@/lib/icons/export";
import { installCommand, SITE_URL, type PackageManager } from "@/lib/site/install";
import { hasIds, parseSvg, toJsx, type SvgElement } from "./svg-jsx";
import { logoFile, logoSvgPath, upstreamUrls, type LogoEntry, type LogoIndex, type LogoKind } from "./types";

/*
 * What the logo page copies and installs: a standalone React component per
 * logo (its icon, and its wordmark when there is one), in the brand's colours,
 * with the light and dark files when the brand has both.
 */

/** "next-js" → "NextJs"; a leading digit gets a "Logo" prefix: "1password" → "Logo1password". */
export function pascalCase(slug: string): string {
  const name = slug.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase()).replace(/[^A-Za-z0-9]/g, "");
  return /^\d/.test(name) ? `Logo${name}` : name;
}

export const logoItemName = (slug: string) => `logo-${slug}`;

export const componentName = (logo: Pick<LogoEntry, "slug">, kind: LogoKind) =>
  `${pascalCase(logo.slug)}${kind === "icon" ? "Logo" : "Wordmark"}`;

/** shadcn command that installs one logo: `@dahomey/logo-…`, or with `url` its full URL. */
export function logoInstallCommand(slug: string, options: { url?: boolean; pm?: PackageManager } = {}): string {
  return installCommand(options.pm ?? "pnpm", logoItemName(slug), { url: options.url });
}

/** How to use the installed logo. */
export function logoUsage(logo: LogoEntry, kind: LogoKind = "icon"): string {
  const name = componentName(logo, kind);
  const themed = (kind === "icon" ? logo.icon : logo.wordmark) === 2;
  return [
    `import { ${name} } from "@/components/dahomey/logos/${logo.slug}";`,
    "",
    `<${name} className="${kind === "icon" ? "size-8" : "h-8 w-auto"}" />`,
    ...(themed ? [`<${name} theme="dark" className="size-8" />`] : []),
  ].join("\n");
}

/** Absolute URL of a hosted file. */
export const logoFileUrl = (file: string) => `${SITE_URL}${logoSvgPath(file)}`;

/** The trademark and source notice, safe inside a comment. */
export function logoNotice(index: Pick<LogoIndex, "sources">, logo: LogoEntry): string[] {
  const source = index.sources[logo.source];
  const lines = [
    commentText(`${logo.title}: logo and name are trademarks of their owner, shown to refer to the brand.`),
    ...(logo.guidelines ? [commentText(`Brand guidelines: ${logo.guidelines}`)] : []),
    ...(logo.hex
      ? [
          commentText(
            `Official colour (hex): ${logo.hex}${logo.mono ? `; on ${logo.mono} backgrounds, the plain ${logo.mono === "dark" ? "white" : "black"} version` : ""}.`,
          ),
        ]
      : []),
    commentText(
      logo.license
        ? `From ${source.name} (${source.repo}, ${source.license}); ${source.id === "simple-icons" ? "icon licence" : "files"} ${logo.license.file} (${logo.license.origin}).`
        : `From ${source.name} (${source.repo}, ${source.license}).`,
    ),
    ...upstreamUrls(index, logo).map((u) => commentText(`Source: ${u}`)),
  ];
  return lines.filter(Boolean);
}

type Drawing = { file: string; svg: string };

function drawingFunction(name: string, title: string, drawing: Drawing): { code: string; ids: boolean } {
  const tree: SvgElement = parseSvg(drawing.svg);
  const ids = hasIds(tree);
  const prefix = `lg-${drawing.file}-`;
  const jsx = toJsx(tree, 2, {
    ids: ids ? { prefix } : undefined,
    rootExtra: ` role="img" aria-label={title}{...props}`,
  });
  const code = [
    `function ${name}({ title = ${JSON.stringify(title)}, ...props }: Omit<LogoProps, "theme">) {`,
    ...(ids ? ['  const uid = `lg${useId().replace(/[^a-zA-Z0-9]/g, "")}-`;'] : []),
    "  return (",
    jsx.replace(/\{\.\.\.props\}/, " {...props}"),
    "  );",
    "}",
  ].join("\n");
  return { code, ids };
}

/**
 * Source of the file a logo's registry item installs. `read` gives the cleaned
 * markup of one of the logo's files.
 */
export function logoModuleSource(index: Pick<LogoIndex, "sources">, logo: LogoEntry, read: (file: string) => string | null): string {
  const parts: string[] = [];
  let usesIds = false;
  for (const kind of ["icon", "wordmark"] as const) {
    const form = kind === "icon" ? logo.icon : logo.wordmark;
    if (!form) continue;
    const exported = componentName(logo, kind);
    const title = kind === "icon" ? logo.title : `${logo.title} wordmark`;
    if (form === 1) {
      const file = logoFile(logo, kind)!;
      const svg = read(file);
      if (!svg) throw new Error(`missing file ${file}`);
      const fn = drawingFunction(`${exported}Drawing`, title, { file, svg });
      usesIds ||= fn.ids;
      parts.push(
        fn.code,
        "",
        `export function ${exported}({ theme: _theme, ...props }: LogoProps) {`,
        `  return <${exported}Drawing {...props} />;`,
        "}",
      );
    } else {
      for (const theme of ["light", "dark"] as const) {
        const file = logoFile(logo, kind, theme)!;
        const svg = read(file);
        if (!svg) throw new Error(`missing file ${file}`);
        const fn = drawingFunction(`${exported}${theme === "light" ? "Light" : "Dark"}`, title, { file, svg });
        usesIds ||= fn.ids;
        parts.push(fn.code, "");
      }
      parts.push(
        `/** The ${kind}: the light-background drawing, the dark one under .dark, or the one \`theme\` names. */`,
        `export function ${exported}({ theme = "auto", className, ...props }: LogoProps) {`,
        `  if (theme === "light") return <${exported}Light className={className} {...props} />;`,
        `  if (theme === "dark") return <${exported}Dark className={className} {...props} />;`,
        "  return (",
        "    <>",
        `      <${exported}Light className={join(className, "dark:hidden")} {...props} />`,
        `      <${exported}Dark className={join(className, "hidden dark:inline")} {...props} />`,
        "    </>",
        "  );",
        "}",
      );
    }
    parts.push("");
  }
  const themed = logo.icon === 2 || logo.wordmark === 2;
  // Ids need useId, a client hook: the module is then a client module, like the site's icons.
  return [
    ...(usesIds ? ['"use client";', ""] : []),
    `import ${usesIds ? "{ useId, type SVGProps }" : "type { SVGProps }"} from "react";`,
    "",
    "/*",
    ...logoNotice(index, logo).map((l) => ` * ${l}`),
    " */",
    "",
    "export type LogoProps = SVGProps<SVGSVGElement> & {",
    '  /** "auto" (default) shows the light-background drawing, and the dark one under a .dark ancestor. */',
    '  theme?: "auto" | "light" | "dark";',
    "  /** Accessible name; the brand's name by default. */",
    "  title?: string;",
    "};",
    "",
    ...(themed ? ['const join = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ");', ""] : []),
    ...parts,
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\n*$/, "\n");
}

/** The shadcn registry item of one logo. */
export function logoRegistryItem(index: Pick<LogoIndex, "sources">, logo: LogoEntry, read: (file: string) => string | null) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(logo.slug)) throw new Error(`invalid logo slug: ${logo.slug}`);
  const source = index.sources[logo.source];
  const kinds = [logo.icon && "icon", logo.wordmark && "wordmark"].filter(Boolean).join(" and ");
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: logoItemName(logo.slug),
    type: "registry:ui",
    title: `${logo.title} logo`,
    description: `The ${logo.title} ${kinds} in its official colours, as a React component${
      logo.icon === 2 || logo.wordmark === 2 ? " with its light and dark versions" : ""
    }. ${logo.title} is a trademark of its owner: use the logo to refer to the brand${logo.guidelines ? `, following its guidelines (${logo.guidelines})` : ""}.`,
    files: [
      {
        path: `registry/dahomey/logos/${logo.slug}.tsx`,
        type: "registry:ui",
        target: `@components/dahomey/logos/${logo.slug}.tsx`,
        content: logoModuleSource(index, logo, read),
      },
    ],
    meta: {
      trademark: true,
      brand: logo.title,
      url: logo.url,
      guidelines: logo.guidelines,
      source: source.name,
      sourceUrls: upstreamUrls(index, logo),
      license: logo.license ? logo.license.file : `${source.name} collection, ${source.license}; logo: trademark of its owner`,
      pro: false,
    },
  };
}

import {
  buildIconTree,
  svgToString,
  type IconColors,
  type IconData,
  type IconStyle,
  type SvgNode,
} from "@/lib/icon-engine";
import { installCommand, itemUrl, SITE_URL, type PackageManager } from "@/lib/site/install";
import { iconLabel, type IconSetInfo } from "./types";

/*
 * What the icon page copies and downloads: SVG markup, a standalone React
 * component, the registry item of one icon and its install command.
 */


export type IconRef = { id: string; name: string; set: IconSetInfo };

/** "lucide-arrow-right" → "LucideArrowRight". */
export function pascalCase(id: string): string {
  return id
    .replace(/(^|[-_])([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())
    .replace(/[^A-Za-z0-9]/g, "")
    .replace(/^(\d)/, "Icon$1");
}

/**
 * Text safe inside a JS block or line comment and an XML comment: a whitelist of
 * characters (no asterisk, angle brackets, "!", quotes or control characters, so
 * no comment opener or closer can be formed), then runs of hyphens and spaces
 * collapsed until the text no longer changes, so removing one character can
 * never rebuild a double hyphen.
 */
export function commentText(text: string): string {
  let out = text.replace(/[^\p{L}\p{N} .,:;()©@/+_'&-]/gu, " ");
  for (let previous = ""; previous !== out; ) {
    previous = out;
    out = out.replace(/-{2,}/g, "-").replace(/\s{2,}/g, " ");
  }
  return out.trim();
}

const notice = (icon: IconRef) =>
  commentText(`${iconLabel(icon.name)}, ${icon.set.name} (${icon.set.license}), ${icon.set.copyright}`);

/** SVG markup with the theme colours as fallbacks, ready to paste or save. */
export function iconSvg(icon: IconRef, data: IconData, style: Partial<IconStyle>, colors?: Partial<IconColors>): string {
  const svg = svgToString(buildIconTree(data, style, { id: icon.id, colors }));
  return `<!-- ${notice(icon)} -->\n${svg}`;
}

const JSX_ATTRS: Record<string, string> = {
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-dasharray": "strokeDasharray",
  "fill-rule": "fillRule",
};

/** A JSX attribute value: a plain string when JSX reads it literally, else an expression. */
function jsxValue(value: string): string {
  return /^[^"\\{}<>&\n]*$/.test(value) ? `"${value}"` : `{${JSON.stringify(value)}}`;
}

function jsxStyle(style: string): string {
  const entries = style
    .split(";")
    .map((rule) => {
      const at = rule.indexOf(":");
      if (at < 0) return null;
      const key = rule.slice(0, at).trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      return `${key}: ${JSON.stringify(rule.slice(at + 1).trim())}`;
    })
    .filter(Boolean);
  return `{{ ${entries.join(", ")} }}`;
}

function jsx(node: SvgNode, depth: number, root = false): string {
  const pad = "  ".repeat(depth);
  const attrs = Object.entries(node.attrs)
    .filter(([key]) => !(root && key === "xmlns"))
    .map(([key, value]) => (key === "style" ? ` style=${jsxStyle(value)}` : ` ${JSX_ATTRS[key] ?? key}=${jsxValue(value)}`))
    .join("");
  const spread = root ? " {...props}" : "";
  if (node.text !== undefined) return `${pad}<${node.tag}${attrs}${spread}>{${JSON.stringify(node.text)}}</${node.tag}>`;
  if (!node.children?.length) return `${pad}<${node.tag}${attrs}${spread} />`;
  return `${pad}<${node.tag}${attrs}${spread}>\n${node.children.map((c) => jsx(c, depth + 1)).join("\n")}\n${pad}</${node.tag}>`;
}

/** A standalone React component of the icon in its current style (no dependency). */
export function iconReact(icon: IconRef, data: IconData, style: Partial<IconStyle>, colors?: Partial<IconColors>): string {
  const tree = buildIconTree(data, style, { id: icon.id, colors });
  const name = `${pascalCase(icon.name)}Icon`;
  return [
    `// ${notice(icon)}`,
    `import type { SVGProps } from "react";`,
    "",
    `export function ${name}(props: SVGProps<SVGSVGElement>) {`,
    "  return (",
    jsx(tree, 2, true),
    "  );",
    "}",
    "",
  ].join("\n");
}

export const iconItemName = (id: string) => `icon-${id}`;

/** shadcn command that installs one icon as a component: `@dahomey/icon-…`, or with `url` its full URL (no setup). */
export function iconInstallCommand(id: string, options: { url?: boolean; pm?: PackageManager } = {}): string {
  return installCommand(options.pm ?? "pnpm", iconItemName(id), { url: options.url });
}

/** How to use the installed icon, in the style shown. */
export function iconUsage(icon: IconRef, style: Partial<IconStyle>, defaults: IconStyle): string {
  const props = Object.entries(style)
    .filter(([key, value]) => key !== "size" && value !== defaults[key as keyof IconStyle])
    .map(([key, value]) => (typeof value === "string" ? `${key}="${value}"` : `${key}={${value}}`));
  return [
    `import { ${pascalCase(icon.id)} } from "@/components/dahomey/icons/${icon.id}";`,
    "",
    `<${pascalCase(icon.id)}${props.length ? ` ${props.join(" ")}` : ""} />`,
  ].join("\n");
}

/** Source of the file an icon's registry item installs. */
export function iconModuleSource(icon: IconRef, data: IconData): string {
  // A client module, like the Icon component it calls, so server pages can render it.
  // The notice follows the import: the shadcn CLI drops comments that open a file.
  return [
    `"use client";`,
    "",
    `import { createIcon } from "@/components/dahomey/icon";`,
    "",
    "/*",
    ` * ${notice(icon)}`,
    ` * ${commentText(`${icon.set.url} (licence: ${SITE_URL}${icon.set.licenseUrl})`)}`,
    " * Redrawn on the 24×24 grid of Dahomey Design.",
    " */",
    `export const ${pascalCase(icon.id)} = createIcon(${JSON.stringify(icon.id)}, ${JSON.stringify(data)});`,
    "",
  ].join("\n");
}

/** The shadcn registry item of one icon; it depends on the `icon` item (component and engine). */
export function iconRegistryItem(icon: IconRef, data: IconData) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(icon.id)) throw new Error(`invalid icon id: ${icon.id}`);
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: iconItemName(icon.id),
    type: "registry:ui",
    title: `${iconLabel(icon.name)} icon`,
    description: `The ${iconLabel(icon.name).toLowerCase()} icon from ${icon.set.name} (${icon.set.license}), as a Dahomey <Icon> component: outline, filled or duotone, any weight, corners, line, colour or gradient.`,
    registryDependencies: [itemUrl("icon")],
    files: [
      {
        path: `registry/dahomey/icons/${icon.id}.tsx`,
        type: "registry:ui",
        target: `@components/dahomey/icons/${icon.id}.tsx`,
        content: iconModuleSource(icon, data),
      },
    ],
    meta: { set: icon.set.id, license: icon.set.license, copyright: icon.set.copyright, pro: false },
  };
}

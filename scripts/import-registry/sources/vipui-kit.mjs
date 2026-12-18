// What vip/ui's components, blocks and charts share once imported into Dahomey: the pinned
// repository, the licence, the Phosphor → lucide swap, the tailwind-variants stand-in, and the
// mapping of vip/ui's own tokens (success, warning, highlight, card shadows, easing, chart series)
// onto Dahomey's.
//
// Decision (see the vip/ui report): React Aria Components stays a dependency. 70 of the 122
// components are built on it (keyboard, focus and screen-reader behaviour, date and colour
// maths), and every block and chart installs at least one of them; rewriting them on Base UI
// would be a fork, not an import. react-aria-components, react-aria, @internationalized/date and
// the Tailwind plugin tailwindcss-react-aria-components are Apache-2.0 (Adobe), listed in
// THIRD_PARTY.md. Phosphor icons and tailwind-variants are not added: icons become lucide-react,
// tailwind-variants becomes a 70-line helper on class-variance-authority and tailwind-merge.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** thevipinmishra/vip-ui at the commit the import reads (main, 25 Nov 2026). */
export const SHA = "6c1ac0e763946d05ede280548b4b4cff39eb51d5";
export const RAW = `https://raw.githubusercontent.com/thevipinmishra/vip-ui/${SHA}`;

const here = dirname(fileURLToPath(import.meta.url));
/** Phosphor icon → lucide-react icon of the same meaning (reviewed by hand). ROSETTE: Dahomey's rosette. */
export const ICONS = JSON.parse(readFileSync(join(here, "vipui.icons.json"), "utf8"));

const MIT = 'MIT License. Copyright (c) 2026 vip/ui contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';

export const licence = (usedIn) => ({
  spdx: "MIT",
  copyright: "Copyright (c) 2026 vip/ui contributors",
  url: "https://github.com/thevipinmishra/vip-ui",
  thirdParty: [
    `- Source: https://vip-ui.dev (registry https://vip-ui.dev/r, repository https://github.com/thevipinmishra/vip-ui at commit ${SHA.slice(0, 7)}).`,
    "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 vip/ui contributors »).",
    `- Used in: ${usedIn}`,
    "- Changes: Dahomey paths and tokens (success → brand-3, warning → primary, chart series → primary, brand-2, brand-3 and foreground tints, no card shadows); Phosphor icons swapped for lucide-react equivalents, check marks for Dahomey's rosette; tailwind-variants replaced by a helper on class-variance-authority and tailwind-merge (`kit/tv.ts`); vip/ui's easing and animation tokens written out in the classes.",
    "- Depends on React Aria Components, React Aria and @internationalized/date (Apache-2.0, Adobe) and the Tailwind plugin tailwindcss-react-aria-components (Apache-2.0, Adobe), installed from npm; their source is not copied.",
    "",
    MIT,
  ].join("\n"),
});

// ---------------------------------------------------------------- tailwind-variants stand-in

/** `tv()` and `cn()` with tailwind-variants' API, on class-variance-authority's rules and tailwind-merge. */
export const TV_KIT = `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names; later Tailwind classes win over earlier ones. */
export type CnOptions = ClassValue[];
export function cn(...classes: CnOptions): string {
  return twMerge(clsx(classes));
}

type Variants = Record<string, Record<string, ClassValue>>;
type Key<T> = T extends "true" | "false" ? boolean : T;
type Selection<V extends Variants> = { [K in keyof V]?: Key<keyof V[K] & string> };
type Compound<V extends Variants> = { [K in keyof V]?: Key<keyof V[K] & string> | Key<keyof V[K] & string>[] } & { class?: ClassValue; className?: ClassValue };

// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- no parent recipe: no inherited variants
type None = {};

type Config<V extends Variants, P extends Variants> = {
  extend?: Recipe<P>;
  base?: ClassValue;
  variants?: V;
  compoundVariants?: Compound<NoInfer<V & P>>[];
  defaultVariants?: Selection<NoInfer<V & P>>;
};

export type Recipe<V extends Variants> = ((props?: Selection<V> & { class?: ClassValue; className?: ClassValue }) => string) & {
  base: ClassValue;
  variants: V;
  compoundVariants: Compound<V>[];
  defaultVariants: Selection<V>;
};

/** The variant props a recipe takes. */
export type VariantProps<R> = R extends Recipe<infer V> ? Selection<V> : never;

/**
 * A class recipe: base classes, then one class list per chosen variant, then the compound
 * variants that match. A boolean variant ({ true: …, false: … }) left unset reads as false.
 */
export function tv<V extends Variants = None, P extends Variants = None>(config: Config<V, P>): Recipe<V & P> {
  const parent = config.extend;
  const base = [parent?.base, config.base];
  const variants = { ...(parent?.variants ?? {}) } as Variants;
  for (const [k, v] of Object.entries(config.variants ?? {})) variants[k] = { ...(variants[k] ?? {}), ...v };
  const compoundVariants = [...(parent?.compoundVariants ?? []), ...(config.compoundVariants ?? [])] as Compound<Variants>[];
  const defaultVariants = { ...(parent?.defaultVariants ?? {}), ...(config.defaultVariants ?? {}) } as Record<string, unknown>;
  const value = (props: Record<string, unknown>, k: string) => {
    const v = props[k] ?? defaultVariants[k];
    if (v === undefined && variants[k] && ("true" in variants[k] || "false" in variants[k])) return false;
    return v;
  };
  const recipe = ((props: Record<string, unknown> = {}) => {
    const picked = Object.keys(variants).map((k) => {
      const v = value(props, k);
      return v === undefined || v === null ? undefined : variants[k][String(v)];
    });
    const compounds = compoundVariants
      .filter((c) => Object.entries(c).every(([k, want]) => k === "class" || k === "className" || (Array.isArray(want) ? want.includes(value(props, k) as never) : value(props, k) === want)))
      .map((c) => [c.class, c.className]);
    return twMerge(clsx(base, picked, compounds, props.class as ClassValue, props.className as ClassValue));
  }) as Recipe<V & P>;
  return Object.assign(recipe, { base: config.base, variants, compoundVariants, defaultVariants }) as Recipe<V & P>;
}
`;

/** Dahomey's rosette in place of a check icon: an eight-lobed outline with its check, in currentColor. */
export const ROSETTE_KIT = `import type { SVGProps } from "react";

const ROSETTE = (() => {
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / 8 - Math.PI / 2;
    return \`\${(12 + 8.6 * Math.cos(a)).toFixed(2)} \${(12 + 8.6 * Math.sin(a)).toFixed(2)}\`;
  };
  let d = \`M\${point(0)}\`;
  for (let i = 1; i <= 8; i++) d += \`A3.6 3.6 0 0 1 \${point(i)}\`;
  return \`\${d}Z\`;
})();

type RosetteProps = Omit<SVGProps<SVGSVGElement>, "ref"> & { size?: number | string; strokeWidth?: number | string; absoluteStrokeWidth?: boolean };

/** Dahomey's sign for « done »: a rosette with its check, drawn in the current colour. Takes lucide's props. */
export function Rosette({ size = 24, strokeWidth = 2, absoluteStrokeWidth, className, fill, ...props }: RosetteProps) {
  void absoluteStrokeWidth;
  void fill;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d={ROSETTE} />
      <path d="M8.4 12.2l2.4 2.4 4.8-5.1" />
    </svg>
  );
}
`;

// ---------------------------------------------------------------- icons

const PHOSPHOR_IMPORT = /import\s*(type\s*)?\{([^}]*)\}\s*from\s*["']@phosphor-icons\/react(?:\/ssr)?["'];?/g;
/** Phosphor's weights as lucide props: stroke width for the line weights, a fill for « fill ». */
const WEIGHT = { thin: { strokeWidth: "1.25" }, light: { strokeWidth: "1.5" }, regular: {}, bold: { strokeWidth: "2.5" }, duotone: {}, fill: { fill: "currentColor" } };

/** The Phosphor icons a file imports that have no lucide equivalent in the map. */
export function unmappedIcons(code) {
  const out = [];
  for (const m of code.matchAll(PHOSPHOR_IMPORT))
    for (const part of m[2].split(",")) {
      const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0];
      if (name && name !== "Icon" && name !== "IconProps" && name !== "IconWeight" && !ICONS[name]) out.push(name);
    }
  return out;
}

/**
 * Phosphor imports → lucide-react (same local names, so the markup does not change). Phosphor draws
 * at the text size (1em): an icon with no size of its own keeps that. `weight` becomes lucide's
 * stroke width or fill.
 */
export function swapIcons(code) {
  const locals = new Set();
  let rosette = false;
  let out = code.replace(PHOSPHOR_IMPORT, (whole, type, list) => {
    const lucide = [];
    const types = [];
    for (const part of list.split(",")) {
      const t = part.trim();
      if (!t) continue;
      const isType = /^type\s+/.test(t) || Boolean(type);
      const [name, alias] = t.replace(/^type\s+/, "").split(/\s+as\s+/);
      const local = alias ?? name;
      if (name === "Icon") {
        types.push(local === "LucideIcon" ? "LucideIcon" : `LucideIcon as ${local}`);
        continue;
      }
      if (name === "IconProps") {
        types.push(local === "LucideProps" ? "LucideProps" : `LucideProps as ${local}`);
        continue;
      }
      if (name === "IconWeight") {
        types.push("__WEIGHT__");
        continue;
      }
      const target = ICONS[name];
      if (!target) return whole; // refused by prepare (unmapped icon)
      if (isType) continue;
      locals.add(local);
      if (target === "ROSETTE") {
        rosette = true;
        lucide.push(`__ROSETTE__${local}`);
      } else lucide.push(target === local ? target : `${target} as ${local}`);
    }
    const lines = [];
    const plain = lucide.filter((s) => !s.startsWith("__ROSETTE__"));
    const ros = lucide.filter((s) => s.startsWith("__ROSETTE__")).map((s) => s.slice("__ROSETTE__".length));
    const realTypes = types.filter((t) => t !== "__WEIGHT__");
    if (plain.length) lines.push(`import { ${plain.join(", ")} } from "lucide-react";`);
    if (realTypes.length) lines.push(`import type { ${realTypes.join(", ")} } from "lucide-react";`);
    if (types.includes("__WEIGHT__")) lines.push('type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";');
    for (const l of ros) lines.push(`import { Rosette as ${l} } from "@/kit/rosette";`);
    return lines.join("\n");
  });
  if (!locals.size && !/LucideIcon/.test(out)) return { code: out, rosette };
  // weight="bold" / weight={a ? "fill" : "regular"} → lucide props.
  out = out.replace(/\sweight=(?:"(\w+)"|\{\s*([^{}?]+?)\s*\?\s*"(\w+)"\s*:\s*"(\w+)"\s*\})/g, (whole, fixed, cond, a, b) => {
    if (fixed) {
      const w = WEIGHT[fixed];
      if (!w) return whole;
      return Object.entries(w).map(([k, v]) => (k === "strokeWidth" ? ` strokeWidth={${v}}` : ` ${k}="${v}"`)).join("");
    }
    const [wa, wb] = [WEIGHT[a] ?? {}, WEIGHT[b] ?? {}];
    const parts = [];
    if (wa.fill || wb.fill) parts.push(` fill={${cond} ? "${wa.fill ?? "none"}" : "${wb.fill ?? "none"}"}`);
    if (wa.strokeWidth || wb.strokeWidth) parts.push(` strokeWidth={${cond} ? ${wa.strokeWidth ?? 2} : ${wb.strokeWidth ?? 2}}`);
    return parts.join("");
  });
  // Phosphor draws at 1em unless sized; lucide at 24px.
  for (const local of locals) {
    out = out.replace(new RegExp(`<${local}\\b(?![\\w.])([^>]*?)(/?)>`, "g"), (tag, attrs, slash) => (/\bsize=/.test(attrs) ? tag : `<${local} size="1em"${attrs}${slash}>`));
  }
  return { code: out, rosette };
}

// ---------------------------------------------------------------- tokens

const UTIL = "bg|text|border|border-[trblxyse]|ring|ring-offset|outline|fill|stroke|from|via|to|decoration|divide|caret|accent|shadow|inset-ring";

/** vip/ui's own colour tokens → Dahomey's: success → brand-3, warning → primary, highlight → a foreground tint. */
/** Text in a brand colour, darkened (light mode) or lightened (dark mode) toward the foreground: 4.5:1 on its tint. */
const TEXT_SUCCESS = "[color-mix(in_oklab,var(--brand-3)_58%,var(--foreground))]";
const TEXT_WARNING = "[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]";
const TOKEN_CLASSES = [
  ["text-success-foreground", TEXT_SUCCESS],
  ["text-success", TEXT_SUCCESS],
  ["text-warning-foreground", TEXT_WARNING],
  ["text-warning", TEXT_WARNING],
  // Links and accents in the primary colour: the laterite reads at 3.9:1 on the dark ground, mixed toward the text it passes 4.5:1.
  ["text-primary", TEXT_WARNING],
  ["success-subtle", "brand-3/12"],
  ["success-foreground", "brand-3"],
  ["success", "brand-3"],
  ["warning-subtle", "primary/12"],
  ["warning-foreground", "primary"],
  ["warning", "primary"],
  ["highlight", "foreground/6"],
  ["destructive-foreground", "background"],
];
const TOKEN_VARS = {
  "success-subtle": "color-mix(in oklab, var(--brand-3) 12%, transparent)",
  "success-foreground": "var(--brand-3)",
  success: "var(--brand-3)",
  "warning-subtle": "color-mix(in oklab, var(--primary) 12%, transparent)",
  "warning-foreground": "var(--primary)",
  warning: "var(--primary)",
  highlight: "color-mix(in oklab, var(--foreground) 6%, transparent)",
  "destructive-foreground": "var(--background)",
};
/** Chart series, as Dahomey's own charts take them (chart-core.ts). */
const CHART_SERIES = [
  "var(--primary)",
  "var(--brand-2, var(--primary))",
  "var(--brand-3, var(--primary))",
  "color-mix(in srgb, var(--foreground) 52%, transparent)",
  "color-mix(in srgb, var(--foreground) 28%, transparent)",
  "color-mix(in srgb, var(--foreground) 72%, transparent)",
];
/** vip/ui's animation tokens, written out (the keyframes travel in the item's css). */
const ANIMATIONS = {
  "animate-text-shimmer": "animate-[text-shimmer-sweep_var(--text-shimmer-duration,2.1333s)_ease-in-out_infinite]",
  "animate-progress-indeterminate": "animate-[progress-sweep_1.6s_linear_infinite]",
  "animate-caret": "animate-[caret-breathe_1.1s_ease-in-out_infinite]",
  "animate-skeleton": "animate-[skeleton-sweep_1.6s_linear_infinite]",
  "animate-border-beam": "animate-[border-beam-spin_6s_linear_infinite]",
};

export function mapTokens(code) {
  let out = code;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  for (const [from, to] of TOKEN_CLASSES) {
    if (from.startsWith("text-")) {
      out = out.replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*)${esc(from)}(?:\\/\\d{1,3})?(?![\\w-])`, "g"), (whole, variants) => `${variants}text-${to}`);
      continue;
    }
    // bg-success, text-success/80 (opacity on a token that has one is dropped: the token's own wins).
    out = out.replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*)(${UTIL})-${esc(from)}(?:\\/(\\d{1,3}))?(?![\\w-])`, "g"), (whole, variants, util, alpha) => {
      const [name, own] = to.split("/");
      const a = own && alpha ? Math.round((Number(own) * Number(alpha)) / 100) : own ?? alpha;
      return `${variants}${util}-${name}${a ? `/${a}` : ""}`;
    });
  }
  for (const [from, to] of Object.entries(TOKEN_VARS)) out = out.replace(new RegExp(`var\\(--${esc(from)}\\)`, "g"), to).replace(new RegExp(`var\\(--${esc(from)},\\s*([^()]*(?:\\([^()]*\\))?[^()]*)\\)`, "g"), to);
  // Chart series: vip/ui reads the shadcn --chart-N; Dahomey's series are its brand colours.
  out = out.replace(/"--ts-chart-(\d)":\s*"var\(--chart-\d,[^"]*"/g, (m, n) => `"--ts-chart-${n}": "${CHART_SERIES[Number(n) - 1] ?? CHART_SERIES[0]}"`);
  out = out.replace(/var\(--chart-(\d)\)/g, (m, n) => CHART_SERIES[Number(n) - 1] ?? m);
  // No card shadows: surfaces stand apart by their tint. Floating panels keep a hairline ring.
  out = out
    .replace(/(?<![\w-])((?:[\w-]+:)*)shadow-\(--shadow-(?:card|inset)\)/g, "")
    .replace(/(?<![\w-])((?:[\w-]+:)*)shadow-\(--shadow-float\)/g, "$1ring-1 $1ring-border")
    .replace(/(?<![\w-])((?:[\w-]+:)*)shadow-(?:xs|sm|md|lg|xl)(?![\w-])/g, "")
    .replace(/var\(--shadow-(?:card|float|inset)\)/g, "none");
  // No glass: a sticky bar or an overlay keeps its tint, without the blur behind it.
  out = out
    .replace(/(?<![\w-])((?:[\w-]+:)*)backdrop-(?:blur|saturate|brightness)(?:-[\w[\]().]+)?(?![\w-])/g, "")
    .replace(/(?<![\w-])supports-\[backdrop-filter\]:[^\s"'`]+/g, "");
  // Easing and animation tokens, written out.
  out = out
    .replace(/(?<![\w-])ease-out-quint(?![\w-])/g, "ease-[cubic-bezier(0.23,1,0.32,1)]")
    .replace(/var\(--ease-out-quint\)/g, "cubic-bezier(0.23, 1, 0.32, 1)")
    .replace(/(?<![\w-])ease-spring(?![\w-])/g, "ease-[cubic-bezier(0.34,1.36,0.64,1)]")
    .replace(/var\(--ease-spring\)/g, "cubic-bezier(0.34, 1.36, 0.64, 1)");
  for (const [from, to] of Object.entries(ANIMATIONS)) out = out.replace(new RegExp(`(?<![\\w-])${from}(?![\\w-])`, "g"), to);
  // Tidy the spaces a removed class leaves.
  out = out.replace(/(["'`])([^"'`\n]*?)\1/g, (whole, q, body) => (/ {2,}|^ | $/.test(body) && /[a-z]-/.test(body) ? `${q}${body.replace(/ {2,}/g, " ").trim()}${q}` : whole));
  return out;
}

/** A list split on its top-level commas (not those inside <…> or (…)). */
function splitTop(list) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const c of list) {
    if (c === "<" || c === "(" || c === "[") depth++;
    if (c === ">" || c === ")" || c === "]") depth--;
    if (c === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** The common source transform: paths, tailwind-variants, icons, tokens. */
export function vipTransform(code) {
  let out = code
    // Blocks and charts reach the components through ../vip-ui/: by alias, so the importer resolves them.
    .replace(/(["'])(?:\.\.\/)+vip-ui\//g, "$1@/components/vip-ui/")
    .replace(/(["'])@\/components\/ui\//g, "$1@/components/vip-ui/")
    .replace(/(["'])tailwind-variants\1/g, '"@/kit/tv"');
  // Lint the site holds every file to: an empty interface is a type alias; a render function returned
  // from a helper is not a component; a link to « / » in a block is a placeholder.
  out = out
    .replace(/export interface (\w+)\s+extends\s+([^{]+?)\s*\{\s*\}/g, (m, name, list) => `export type ${name} = ${splitTop(list).join(" & ")};`)
    .replace(/(\n\s*)return \(props, renderProps\) => \{/g, "$1// eslint-disable-next-line react/display-name -- a render prop, not a component$1return (props, renderProps) => {")
    .replace(/<a(\s+)href="\/"/g, '<a$1href="#"');
  const swapped = swapIcons(out);
  out = mapTokens(swapped.code);
  return { code: out, rosette: swapped.rosette };
}

export const usesTv = (code) => /["']tailwind-variants["']/.test(code);
export const usesRosette = (code) => {
  for (const m of code.matchAll(PHOSPHOR_IMPORT)) for (const part of m[2].split(",")) if (ICONS[part.trim().split(/\s+as\s+/)[0]] === "ROSETTE") return true;
  return false;
};

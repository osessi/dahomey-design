// A database platform's open UI registry (ui.neon.com, github.com/neondatabase/ui): agent and AI
// controls, operations cards, usage and cost panels, a project-creation block.
//
// - Licence: MIT-style, LICENSE of the repository (« Copyright 2026 Databricks, Inc. », MIT text),
//   pinned below. The registry is free; there is no paid tier.
// - Items and files: packages/registry/registry.json at the pinned commit; each component's own
//   demo.tsx (with its fixtures.ts) is its preview.
// - Brand: every mark and name of the vendor is removed from what shows. Its animated logo loader is
//   left out (a status spinner from lucide stands in where a card waits), sample hosts, database
//   names, docs links and copy are neutral, the source page is called « Lagune Ops ». Its
//   brand-palette shaders and gradient washes are forbidden effects and are left out.
// - Icons: Hugeicons → lucide-react (one name each, sources/neonui.icons.json); `<HugeiconsIcon icon={…}>`
//   becomes a small kit component that renders the lucide icon it is given.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { flattenGradients, flattenSvgGradients } from "./beui.mjs";

export const SHA = "1fa07747ee02f0540cdcc626f0d1dfdd92a548b9";
const REPO = "https://github.com/neondatabase/ui";
const RAW = `https://raw.githubusercontent.com/neondatabase/ui/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/neonui/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const tryGet = (path) => get(path).catch(() => null);
const curation = JSON.parse(readFileSync(join(here, "neonui.curation.json"), "utf8"));
const ICONS = JSON.parse(readFileSync(join(here, "neonui.icons.json"), "utf8"));
const LISTED = curation.listed;

// ------------------------------------------------------------------ icons, brand, style

const ICON_KIT = `import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

/** Any icon that takes lucide's props: a lucide icon, or Dahomey's rosette. */
export type IconComponent = ComponentType<LucideProps>;

/** Renders the icon it is given (the source passed icon data to one component; the same shape). */
export function LucideIcon({ icon: Icon, ...props }: LucideProps & { icon: IconComponent }) {
  return <Icon aria-hidden="true" {...props} />;
}
`;

const LOADER_KIT = `import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export type StatusLoaderProps = Omit<ComponentProps<"div">, "children"> & {
  label?: string;
  size?: "sm" | "md" | "lg" | number;
  showLabel?: boolean;
  decorative?: boolean;
};

const SIZES = { sm: 16, md: 24, lg: 32 } as const;

/** A waiting state: lucide's spinner, with the label for assistive technology. */
export function StatusLoader({ label = "Loading", size = "md", showLabel = false, decorative = false, className, ...props }: StatusLoaderProps) {
  const px = typeof size === "number" ? size : SIZES[size];
  return (
    <div role={decorative ? undefined : "status"} aria-hidden={decorative || undefined} className={cn("inline-flex items-center gap-2 text-muted-foreground", className)} {...props}>
      <LoaderCircle className="animate-spin motion-reduce:animate-none" style={{ width: px, height: px }} aria-hidden="true" />
      {decorative ? null : <span className={showLabel ? "text-sm" : "sr-only"}>{label}</span>}
    </div>
  );
}
`;

function hugeicons(code) {
  let out = code.replace(/import\s*\{\s*HugeiconsIcon\s*\}\s*from\s*["']@hugeicons\/react["'];?/g, 'import { LucideIcon } from "@/kit/lucide-icon";');
  out = out.replace(/import\s*(type\s*)?\{([^}]*)\}\s*from\s*["']@hugeicons\/core-free-icons["'];?/g, (whole, type, list) => {
    const parts = list.split(",").map((s) => s.trim()).filter(Boolean).map((name) => {
      const [orig, alias] = name.split(/\s+as\s+/);
      const lucide = ICONS[orig];
      if (!lucide) throw new Error(`neonui: no lucide icon for ${orig}`);
      return `${lucide} as ${alias ?? orig}`;
    });
    return `import { ${parts.join(", ")} } from "lucide-react";`;
  });
  return out
    .replace(/import\s*\{\s*(?:type\s+)?IconSvgElement\s*\}\s*from\s*["']@hugeicons\/react["'];?/g, 'import type { IconComponent as IconSvgElement } from "@/kit/lucide-icon";')
    .replace(/import\s*type\s*\{\s*IconSvgElement\s*\}\s*from\s*["']@hugeicons\/react["'];?/g, 'import type { IconComponent as IconSvgElement } from "@/kit/lucide-icon";')
    .replace(/<HugeiconsIcon\b/g, "<LucideIcon");
}

const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);
const patch = (code, list, where) => {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`neonui ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};
// The vendor's loader, class prefix and status colours, as Dahomey's.
const style = (code) =>
  code
    .replace(/import\s*\{\s*NeonLoader\s*\}\s*from\s*["']@\/components\/neon-loader\/neon-loader["'];?/g, 'import { StatusLoader } from "@/kit/status-loader";')
    .replace(/\bNeonLoader\b/g, "StatusLoader")
    .replace(/\bneon-card-wash\b\s?/g, "")
    .replace(/\bneon-(?=[a-z])/g, "nui-")
    .replace(/var\(--neon\)/g, "var(--primary)");
const hold = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (w, d) => (/^0+$/.test(d) ? w : `HASHNUM${d}HASHNUM`));
const release = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

/** The vendor's motion classes, renamed nui-*, without its logo shimmer, card wash and status glow. */
function stylesheet(tokens) {
  const body = tokens.slice(tokens.indexOf("@keyframes neon-scroll-fade-reveal-t"));
  const blocks = [];
  // Top-level rules and at-rules, one by one.
  let depth = 0;
  let start = 0;
  for (let i = 0; i < body.length; i++) {
    if (body[i] === "{") depth++;
    else if (body[i] === "}") {
      depth--;
      if (depth === 0) {
        blocks.push(body.slice(start, i + 1).trim());
        start = i + 1;
      }
    }
  }
  const kept = blocks
    .map((b) => b.replace(/^(?:\/\*[\s\S]*?\*\/\s*)+/, ""))
    .filter((b) => !/neon-mark-shimmer|neon-shimmer|neon-card-wash/.test(b));
  return `/* Motion and scroll classes of the source registry, renamed nui-*: no logo shimmer, card wash or glow. */\n${kept
    .join("\n\n")
    .replace(/box-shadow:\s*0 0 6px 1px[^;]*;/g, "box-shadow: none;")
    .replace(/neon-/g, "nui-")}\n`;
}
let STYLES = "";
const STYLE_NOTE =
  'These parts use a few motion classes (nui-*) from one stylesheet: import it once in your global CSS, after Tailwind (path relative to app/globals.css): @import "../components/dahomey/neonui/styles/neonui.css";';

// ------------------------------------------------------------------ the source

export default {
  id: "neonui",
  prefix: "neonui",
  name: "Lagune Ops",
  homepage: "https://ui.neon.com",
  registryUrl: `${RAW}/packages/registry/registry.json`,
  sourceUrls: ["https://ui.neon.com/r/"],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright 2026 Databricks, Inc.",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://ui.neon.com, its open UI registry (repository ${REPO}, commit ${SHA}, packages/registry/registry.json).`,
      "- Licence: MIT text, LICENSE file of the repository (« Copyright 2026 Databricks, Inc. »). The registry is free, with no paid tier.",
      "- Used in: `registry/dahomey/neonui/`, installed into `components/dahomey/neonui/`: agent and AI controls, operations, usage and cost cards and a project-creation block, with their sample data, and `styles/neonui.css` (motion classes). The site's previews are the components' own demos.",
      "- Changes: every brand mark and name removed from visible copy (its logo loader left out, a lucide spinner instead), Hugeicons swapped for lucide-react, colours from Dahomey's tokens, gradient fills made flat, glows removed, sample hosts and names neutral.",
      "",
      'Copyright 2026 Databricks, Inc. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  scheme: "light",
  cssVars: {
    "--status-active": "--brand-3",
    "--status-scaling": "--primary",
    "--status-sleeping": "--muted-foreground",
    "--color-status-active": "--brand-3",
    "--color-status-scaling": "--primary",
    "--color-status-sleeping": "--muted-foreground",
    "--neon": "--primary",
    "--destructive-foreground": "--primary-foreground",
  },
  page: {
    route: "lagune-ops",
    title: "Lagune Ops",
    section: "composants",
    icon: "neonui",
    lead: "composants d'exploitation et d'agent IA d'un registre ouvert de plateforme de données : choix du niveau de réflexion, puces d'appel d'outil, journal d'activité, clés d'API, coûts et consommation, arbres de branches, création de projet. Toute marque retirée.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth, categorySize: curation.categorySize },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "operations",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  externals: {},
  rel: (file) => file.path.replace(/^src\//, "").replace(/^components\/ui\//, "ui/").replace(/^components\//, ""),

  async loadIndex() {
    const registry = JSON.parse(await get("packages/registry/registry.json"));
    STYLES = stylesheet(await get("packages/registry/src/styles/tokens.css"));
    const items = [];
    for (const entry of registry.items) {
      const keep = LISTED[entry.name] || curation.parts.includes(entry.name);
      const files = [];
      const extraDeps = [];
      if (keep) {
        for (const f of entry.files ?? []) {
          if (f.type === "registry:style") continue;
          files.push({ path: f.path, type: "registry:ui", target: f.path.replace(/^src\//, ""), content: await get(`packages/registry/${f.path}`) });
        }
        // The component's sample data ships with it (its demo reads it).
        const main = entry.files?.[0]?.path ?? "";
        const fixtures = main.replace(/[^/]+$/, "fixtures.ts");
        if (/\/(components|blocks)\/[^/]+\//.test(main)) {
          const content = await tryGet(`packages/registry/${fixtures}`);
          if (content) {
            files.push({ path: fixtures, type: "registry:lib", target: fixtures.replace(/^src\//, ""), content });
            // What the sample data imports installs with it (the consumption math, another part's fixtures).
            for (const [, kind, name] of content.matchAll(/from\s+["']@\/(lib|components)\/([\w-]+)/g)) {
              if (registry.items.some((i) => i.name === name) && name !== entry.name) extraDeps.push(`https://ui.neon.com/r/${name}.json`);
            }
          }
        }
      }
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: "registry:ui",
        dependencies: (entry.dependencies ?? []).filter((d) => !d.startsWith("@hugeicons/")).concat(entry.dependencies?.some((d) => d.startsWith("@hugeicons/")) ? ["lucide-react"] : []),
        registryDependencies: [...new Set([...(entry.registryDependencies ?? []).filter((d) => !/neon-tokens|neon-loader/.test(d)).map((d) => (d.includes("/") ? d : `https://ui.neon.com/r/${d}.json`)), ...extraDeps])],
        files,
        docs: STYLE_NOTE,
      });
    }
    return { items };
  },

  skip(entry) {
    if (LISTED[entry.name] || curation.parts.includes(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]] ?? why[0]}${why[1] ? `: ${why[1]}` : ""}`;
    return "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => hold(rosettes(hugeicons(style(neutral(code)))).code),
  extraFiles: [
    { rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(hugeicons(f.content ?? "")).used) },
    { rel: "kit/lucide-icon.tsx", title: "Lucide icon (Dahomey)", content: ICON_KIT, addTo: (item) => item.files.some((f) => /@hugeicons\/react/.test(f.content ?? "")) },
    { rel: "kit/status-loader.tsx", title: "Status loader (Dahomey)", content: LOADER_KIT, addTo: (item) => item.files.some((f) => /NeonLoader/.test(f.content ?? "")) },
    {
      rel: "styles/neonui.css",
      title: "Motion classes (Dahomey)",
      get content() {
        return STYLES;
      },
      addTo: () => true,
    },
  ],
  transformFile: (code, { rel }) => patch(release(flattenSvgGradients(flattenGradients(code))), curation.filePatches?.[rel], rel),

  async demo(item) {
    const main = item.files.find((f) => /\/(components|blocks)\/[^/]+\//.test(f.path));
    if (!main) return null;
    const path = main.path.replace(/[^/]+$/, "demo.tsx");
    const code = await tryGet(`packages/registry/${path}`);
    if (!code) return null;
    return { code: hold(rosettes(hugeicons(style(patch(neutral(code), curation.demoPatches?.[item.name], `demo ${item.name}`)))).code), origin: path };
  },
  transformDemo: (code) => release(flattenGradients(code)),

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (packages/registry/registry.json and the files it lists).`,
    "Previews: each component's own demo.tsx with its fixtures.ts.",
    "Vendor marks and names removed from visible copy; Hugeicons → lucide-react.",
  ],
};

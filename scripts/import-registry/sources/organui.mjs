// OrganUI (https://organui.com): open-source interface components for healthcare, from the MIT
// repository github.com/organui/organui (default branch master) at a pinned commit.
//
// - Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2026 OrganUI contributors »).
//   Only the code is imported. The 3D organ and condition models (GLB, CC BY / CC BY-SA / BodyParts3D),
//   the molecule structures (PDB files) and the WHO growth tables keep their own licences: none of them
//   is imported, bundled or loaded, so the items that cannot work without them are left out.
// - Items the site marks « coming soon » (patient banner, allergy list, problem list, lab results,
//   NEWS2 chart, vital signs, FHIR) and the off-site growth chart are not imported.
// - Every item is read from packages/registry (Base UI build, `base-nova`). The shadcn/ui primitives
//   they use that Dahomey does not ship (chart, alert, item, field, trace…) travel with them, from the
//   repository's own packages/ui at the same commit. The demos are the site's examples (apps/web/examples),
//   on its fictional sample data.
// - Icons: OrganUI draws them through an `IconPlaceholder` that the shadcn CLI swaps for the project's
//   icon library; here each one becomes its lucide icon.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { keepNeutrals, mapShapes, flattenSvgGradients } from "./beui.mjs";
import { mapTheme } from "../lib/theme.mjs";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "21439ee45a2efb8cd9d970e9b56405b294e3744d";
const REPO = "https://github.com/organui/organui";
const RAW = `https://raw.githubusercontent.com/organui/organui/${SHA}`;
const SITE = "https://organui.com";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "organui.curation.json"), "utf8"));
const textCache = join(here, "../.cache/organui/text");
const getText = (path) => fetchText(`${RAW}/${path}`, textCache).catch(() => null);

/** shadcn/ui items Dahomey ships with the same API. */
const EQUIVALENTS = ["button", "badge", "card", "input", "textarea", "label", "kbd"];

// ------------------------------------------------------------------ code

/** `<IconPlaceholder lucide="CheckIcon" tabler="…" … />` → `<CheckIcon … />`, imported from lucide-react. */
export function placeholderIcons(code) {
  if (!code.includes("IconPlaceholder")) return code;
  const used = new Set();
  let out = code.replace(/<IconPlaceholder\b([\s\S]*?)\/>/g, (whole, attrs) => {
    const name = attrs.match(/\blucide="(\w+)"/)?.[1];
    if (!name) throw new Error(`IconPlaceholder without a lucide name: ${whole.slice(0, 80)}`);
    used.add(name);
    const rest = attrs.replace(/\s*\b(?:lucide|tabler|hugeicons|phosphor|remixicon)="[^"]*"/g, "");
    return `<${name}${rest}/>`;
  });
  out = out.replace(/import\s*\{\s*IconPlaceholder\s*\}\s*from\s*["']@\/icons\/icon-placeholder["'];?\n?/, "");
  const lucide = out.match(/import\s*\{([^}]*)\}\s*from\s*["']lucide-react["']/);
  if (lucide) {
    const have = new Set(lucide[1].split(",").map((s) => s.trim().split(/\s+as\s+/).pop()).filter(Boolean));
    const add = [...used].filter((n) => !have.has(n));
    if (add.length) out = out.replace(lucide[0], `import {${lucide[1].replace(/\s*$/, "")}, ${add.join(", ")} } from "lucide-react"`);
  } else {
    // After the directive and the first import block.
    const line = `import { ${[...used].sort().join(", ")} } from "lucide-react"\n`;
    out = /^\s*["']use client["']/.test(out) ? out.replace(/^(\s*["']use client["'];?\n)/, `$1${line}`) : line + out;
  }
  return out;
}

/** The workspace aliases of OrganUI's repository, as the registry installs them. */
function aliases(code) {
  return code
    .replace(/from\s+(["'])cn\1/g, 'from "@/lib/utils"')
    .replace(/(["'])@workspace\/ui\/lib\/utils\1/g, '"@/lib/utils"')
    .replace(/(["'])@workspace\/ui\/components\/([\w-]+)\1/g, '"@/components/ui/$2"')
    .replace(/(["'])@workspace\/registry\/([\w-]+)\/([\w-]+)\1/g, '"@/registry/base-nova/$2/$3"')
    .replace(/(["'])@workspace\/registry\/([\w-]+)\1/g, (whole, q, n) => `"@/registry/base-nova/${n}/${n}"`);
}

const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

const hideNumbers = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
const showNumbers = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

/** Radii 6/8/12, no shadows or glows, Dahomey tokens and chart series. */
function houseStyle(code, rel) {
  // shadcn's Base UI style names orientation variants; Base UI sets data-orientation.
  let out = code.replace(/(?<![\w-])data-(horizontal|vertical):/g, "data-[orientation=$1]:");
  out = flattenSvgGradients(mapShapes(out));
  out = showNumbers(keepNeutrals(hideNumbers(out), (c) => mapTheme(c, { scheme: "light", file: rel })));
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  return out;
}

const importsOf = (code) => [...code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);

/** Our folder: <item>/<file> for an item, charts/<file>, ui/<primitive>.tsx. */
function rel(file) {
  const p = file.path;
  if (p.startsWith("packages/ui/src/components/")) return `ui/${p.slice("packages/ui/src/components/".length)}`;
  return p.replace(/^registry\/base-nova\//, "");
}

// ------------------------------------------------------------------ the source

export default {
  id: "organui",
  prefix: "organui",
  name: "OrganUI",
  homepage: SITE,
  registryUrl: `${RAW}/packages/registry/registry.json`,
  namespace: "@organui",
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 OrganUI contributors",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}/docs/components, the registry of the repository ${REPO} (branch master, commit ${SHA}): packages/registry (Base UI build), the shadcn/ui primitives of packages/ui and the examples of apps/web.`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 OrganUI contributors »). The MIT licence covers OrganUI's code only. Its 3D organ and condition models, molecule structures, WHO growth tables and other datasets keep their own licences: none of them is imported, bundled or loaded here.",
      "- The shadcn/ui primitives carried with the items (`ui/`) come from OrganUI's repository and keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).",
      "- Used in: `registry/dahomey/organui/`, installed into `components/dahomey/organui/`.",
      "- Changes: Dahomey paths, colour tokens and chart series; Dahomey's own primitives (button, badge, card, input…) in place of shadcn/ui's; icon placeholders swapped for their lucide icons; radii 6/8/12, no shadows; sample names made neutral. The sample data stays OrganUI's fictional data.",
      "",
      'MIT License. Copyright (c) 2026 OrganUI contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "organui",
    title: "OrganUI",
    section: "composants",
    icon: "organui",
    lead: "composants pour les interfaces de santé : tracé ECG, carte du corps et des dermatomes, plan de prise des médicaments, visionneuse de coupes, hélice d'ADN, éléments d'IA clinique, aides de calcul et graphiques de données de santé. Toutes les données d'exemple sont fictives.",
  },
  preview: {
    size: "md",
    interactive: true,
    width: 640,
    categorySize: curation.categorySize ?? {},
    categoryWidth: curation.categoryWidth ?? {},
    categoryFrame: curation.categoryFrame ?? {},
  },
  categories: curation.categories,
  category: (item) => curation.category[item.name],
  rel,
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  equivalents: Object.fromEntries(EQUIVALENTS.map((n) => [n, n])),
  externals: Object.fromEntries(EQUIVALENTS.map((n) => [`@/components/ui/${n}`, `@/components/dahomey/${n}`])),

  skip(entry) {
    if (curation.soon.includes(entry.name)) return "marked « coming soon » on organui.com (not released): skipped";
    if (curation.duplicates?.[entry.name]) return `duplicate: ${curation.duplicates[entry.name]}`;
    for (const [re, reason] of curation.excludePatterns ?? []) if (new RegExp(re).test(entry.name)) return reason;
    if (curation.exclude?.[entry.name]) return curation.exclude[entry.name];
    if (!(entry.name in curation.category)) return "not kept after review";
    return null;
  },

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${RAW}/packages/registry/registry.json`);
    const keep = (name) => name in curation.category;
    const prims = new Map();
    const primitive = async (name) => {
      if (prims.has(name)) return prims.get(name);
      const path = `packages/ui/src/components/${name}.tsx`;
      const content = await getText(path);
      const file = content ? { path, target: `components/ui/${name}.tsx`, type: "registry:ui", content: aliases(content) } : null;
      prims.set(name, file);
      return file;
    };
    const items = [];
    for (const entry of registry.items) {
      if (!keep(entry.name)) {
        items.push({ name: entry.name, title: entry.title, type: entry.type, files: [] });
        continue;
      }
      const files = [];
      for (const f of entry.files) {
        const content = await getText(`packages/registry/${f.path}`);
        if (content == null) throw new Error(`${entry.name}: ${f.path} not readable`);
        files.push({ path: f.path, ...(f.target ? { target: f.target } : {}), type: f.type, content: aliases(content) });
      }
      // The primitives it reaches: Dahomey's own when it ships them, else OrganUI's copy travels with it.
      const used = new Set();
      const queue = [...files];
      const seen = new Set();
      while (queue.length) {
        const file = queue.shift();
        for (const spec of importsOf(file.content)) {
          const name = spec.match(/^@\/components\/ui\/([\w-]+)$/)?.[1];
          if (!name) continue;
          if (EQUIVALENTS.includes(name)) {
            used.add(name);
            continue;
          }
          // Another OrganUI item (clinical-citation…) is a registry dependency, not a primitive.
          if (registry.items.some((i) => i.name === name && i.files.some((x) => x.path.includes(`/${name}/`)))) continue;
          if (seen.has(name)) continue;
          seen.add(name);
          const prim = await primitive(name);
          if (!prim) throw new Error(`${entry.name}: primitive ${name} not found`);
          files.push(prim);
          queue.push(prim);
        }
      }
      const deps = (entry.dependencies ?? []).filter((d) => !/^cn@/.test(d));
      for (const f of files) for (const spec of importsOf(f.content)) {
        const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        if (["@base-ui/react", "class-variance-authority", "recharts", "three"].includes(pkg) && !deps.some((d) => d.startsWith(`${pkg}@`) || d === pkg)) deps.push(pkg);
        if (pkg === "lucide-react" && !deps.includes("lucide-react")) deps.push("lucide-react");
      }
      items.push({
        name: entry.name,
        title: entry.title,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description,
        type: entry.type,
        dependencies: deps,
        ...(entry.devDependencies ? { devDependencies: entry.devDependencies } : {}),
        registryDependencies: [...[...used].sort(), ...(entry.registryDependencies ?? []).filter((d) => d.startsWith("@organui/"))],
        files,
      });
    }
    return { items };
  },

  transformSource(code, { item }) {
    let out = neutral(placeholderIcons(code));
    for (const [from, to] of curation.sourcePatches?.[item?.name] ?? []) {
      if (!out.includes(from)) continue;
      out = out.split(from).join(to);
    }
    return out;
  },
  transformFile(code, { item, rel: path }) {
    if (!item) return code;
    let out = houseStyle(code, path);
    for (const [from, to] of curation.patches?.[item.name] ?? []) out = out.split(from).join(to);
    return out;
  },

  // The site's own example for each item, on its fictional sample data.
  async demo(item) {
    // A chart fills the width of its preview, as on organui.com/charts.
    if (item.name.startsWith("chart-")) {
      const name = item.name.replace(/(^|-)(\w)/g, (_, __, ch) => ch.toUpperCase());
      const width = curation.chartWidth?.[item.name] ?? 560;
      return {
        code: `import { ${name} } from "@/registry/base-nova/charts/${item.name}";\n\nexport default function Demo() {\n  return (\n    <div className="w-full" style={{ maxWidth: ${width} }}>\n      <${name} />\n    </div>\n  );\n}\n`,
        origin: `registry/base-nova/charts/demo.tsx`,
      };
    }
    const file = curation.demos?.[item.name];
    if (!file) return null;
    const code = await getText(`apps/web/examples/${file}`);
    if (!code) return null;
    let out = neutral(placeholderIcons(aliases(code)))
      .replace(/(["'])@\/lib\/examples\1/g, '"./kit-examples"')
      .replace(/(["'])@\/lib\/ai-case\1/g, '"./kit-ai-case"')
      .replace(/(["'])@\/lib\/medication-example\1/g, '"./kit-medication-example"')
      .replace(/(["'])@\/components\/ui\/native-select\1/g, '"./kit-native-select"');
    return { code: out, origin: `registry/base-nova/${item.name}/demo.tsx` };
  },
  transformDemo(code, { item }) {
    let out = houseStyle(code, "demo.tsx");
    for (const [from, to] of curation.demoPatches?.[item.name] ?? []) {
      if (!out.includes(from)) throw new Error(`demo ${item.name}: patch no longer applies (${from.slice(0, 70)}…)`);
      out = out.split(from).join(to);
    }
    return out;
  },
  // The demos' shared sample data (fictional), from apps/web/lib.
  async demoFiles() {
    const files = {};
    const ai = await getText("apps/web/lib/ai-case.ts");
    if (ai) files["kit-ai-case.tsx"] = neutral(ai).replace(/(["'])@workspace\/registry\/([\w-]+)\1/g, (w, q, n) => `"@/registry/dahomey/organui/${n}/${n}"`);
    const med = await getText("apps/web/lib/medication-example.ts");
    if (med) files["kit-medication-example.tsx"] = neutral(med).replace(/(["'])@workspace\/registry\/([\w-]+)\1/g, (w, q, n) => `"@/registry/dahomey/organui/${n}/${n}"`);
    // The native select one demo uses (shadcn/ui's, as OrganUI's site ships it).
    const select = await getText("packages/ui/src/components/native-select.tsx");
    if (select) files["kit-native-select.tsx"] = aliases(select);
    const ex = await getText("apps/web/lib/examples.ts");
    if (ex) {
      const block = ex.match(/export const anatomyExampleData[\s\S]*?\n\]\n/)?.[0];
      if (block) files["kit-examples.tsx"] = `import type { AnatomyNode } from "@/registry/dahomey/organui/anatomy-tree/anatomy-tree"\n\n// Original, simplified demo data (OrganUI's docs examples).\n${block}`;
    }
    return files;
  },
  reportNotes: [
    `Repository ${REPO}, branch master, commit ${SHA}: packages/registry/registry.json (148 items), packages/ui primitives and apps/web examples.`,
    "Code only: organ and condition models (GLB), molecule structures (PDB), WHO growth tables and other datasets keep their own licences and are never imported, bundled or loaded.",
    "Items marked « coming soon » on organui.com (and the off-site growth chart) are skipped.",
  ],
};

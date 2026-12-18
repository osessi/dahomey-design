// Optics (https://optics.agusmayol.com.ar): a component library on Base UI and Tailwind v4, mostly shadcn/ui
// parts redrawn with raised, gradient-lit buttons, plus a few components of its own.
//
// - Licence: MIT, LICENSE of github.com/agusmayol/optics (« MIT License  Copyright (c) 2025 Agustín
//   Mayol »), pinned below. The library is free; there is no paid tier.
// - Items and files: registry.json of the repository at the pinned commit (JavaScript, .jsx).
// - Only Optics' own components that Dahomey does not have are listed (guided tour, show more, layout
//   grid). The shadcn/ui parts they use (button, popover, accordion…) install with them, unlisted.
//   Components the docs credit to other libraries (21st.dev community, LuxeUI, CuiCui, Animate UI) are
//   not taken: their licence is not Optics'.
// - Previews: the demo of each component's docs page (app/components/<name>/page.jsx, `demoComponent`).
// - Style: the button's gradients, text shadows and tinted shadows are flattened to Dahomey's tokens.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";

export const SHA = "1742d26f0944d4a31708bc4ed74aff72f19cf43a";
const REPO = "https://github.com/agusmayol/optics";
const RAW = `https://raw.githubusercontent.com/agusmayol/optics/${SHA}`;
const SITE = "https://optics.agusmayol.com.ar";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/optics/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "optics.curation.json"), "utf8"));
const LISTED = curation.listed;

// ------------------------------------------------------------------ house style

/** The button's variants, flat: one fill from Dahomey's tokens, no gradient, text shadow or tinted shadow. */
const FLAT_BUTTON = {
  default: "bg-primary text-primary-foreground border border-primary hover:bg-primary/90",
  secondary: "bg-surface-2 text-foreground border border-border hover:bg-surface-3",
  decorations: "bg-background text-foreground border border-border hover:bg-surface-2",
  muted: "bg-surface-2 text-foreground hover:bg-surface-3",
  info: "bg-brand-2 text-white border-0 hover:bg-brand-2/90",
  success: "bg-brand-3 text-white border-0 hover:bg-brand-3/90",
  warning: "bg-primary text-primary-foreground border-0 hover:bg-primary/90",
  destructive: "bg-destructive text-white border-0 hover:bg-destructive/90",
  raised: "bg-surface-1 text-foreground border border-border border-b-2 hover:bg-surface-2",
};
function flatButton(code) {
  let out = code;
  for (const [name, classes] of Object.entries(FLAT_BUTTON)) {
    const re = new RegExp(`(\\n\\s*${name}:\\s*)"[^"]*"`);
    if (!re.test(out)) throw new Error(`optics button: variant ${name} not found`);
    out = out.replace(re, `$1"${classes}"`);
  }
  return out;
}

const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);
const patch = (code, list, where) => {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`optics ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};

// ------------------------------------------------------------------ the docs page's demo

async function demoOf(name) {
  const page = await get(`app/components/${name}/page.jsx`);
  const head = page.slice(0, page.indexOf("const "));
  const imports = [...head.matchAll(/^import[\s\S]*?;\s*$/gm)].map((m) => m[0]).filter((l) => !/\.\.\/layout|\/dist\/|componentCode|generatedProps/.test(l));
  const start = page.indexOf("const demoComponent");
  const end = page.indexOf("const componentConfig");
  if (start < 0 || end < 0) return null;
  // Helpers declared after the file list (sample data) and the demo itself.
  const afterFiles = page.indexOf("];", page.indexOf("const componentFiles")) + 2;
  const helpers = afterFiles > 1 && afterFiles < start ? page.slice(afterFiles, start) : "";
  return `${imports.join("\n")}\n${helpers}\n${page.slice(start, end)}\nexport default function Demo() {\n\treturn demoComponent;\n}\n`;
}

// ------------------------------------------------------------------ the source

export default {
  id: "optics",
  prefix: "optics",
  name: "Optics",
  homepage: SITE,
  registryUrl: `${RAW}/registry.json`,
  sourceUrls: [`${SITE}/r/`],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2025 Agustín Mayol",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}, Optics (repository ${REPO}, commit ${SHA}, registry.json).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2025 Agustín Mayol »). The library is free, with no paid tier.",
      "- Used in: `registry/dahomey/optics/`, installed into `components/dahomey/optics/`: Optics' own guided tour, show-more and layout grid, with the parts they use. The site's previews are the demos of their docs pages.",
      "- Changes: colours from Dahomey's tokens, the button's gradients, text shadows and tinted shadows made flat, sample text made neutral. Components the docs credit to other libraries are not used.",
      "",
      'MIT License. Copyright (c) 2025 Agustín Mayol. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "optics",
    title: "Optics",
    section: "composants",
    icon: "optics",
    lead: "les composants propres à Optics : une visite guidée pas à pas avec voile et navigation, un texte qui se déplie sous un fondu, une grille de mise en page à repères. Le reste de la bibliothèque reprend des primitives que Dahomey a déjà.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "composants",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  externals: {},
  rel: (file) => file.path.replace(/^registry\/optics\//, ""),

  async loadIndex() {
    const registry = JSON.parse(await get("registry.json"));
    const items = [];
    for (const entry of registry.items) {
      const keep = LISTED[entry.name] || curation.parts.includes(entry.name);
      const files = [];
      if (keep) for (const f of entry.files ?? []) files.push({ path: f.path, type: f.type === "registry:component" ? "registry:ui" : f.type, target: f.target, content: await get(f.path) });
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: "registry:ui",
        dependencies: (entry.dependencies ?? []).filter((d) => !["clsx", "tailwind-merge"].includes(d) || true),
        registryDependencies: entry.registryDependencies ?? [],
        files,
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

  transformSource: (code) => rosettes(neutral(code)).code,
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { rel }) => {
    // Floating panels sit on their border, without a drop shadow.
    const out = (rel === "button.jsx" ? flatButton(code) : code).replace(/ (?:[\w-]+:)*shadow-(?:xs|sm|md|lg)(?![\w/-])/g, "");
    return patch(out, curation.filePatches?.[rel], rel);
  },

  async demo(item) {
    const code = await demoOf(item.name);
    if (!code) return null;
    return rosettes(patch(neutral(code), curation.demoPatches?.[item.name], `demo ${item.name}`)).code;
  },

  // Optics is JavaScript: TypeScript infers its props from default values (a `null` child, a string colour).
  // The demos take its components untyped, as a JavaScript project would.
  transformDemo: (code) => {
    const names = [];
    let out = code.replace(/import \{([^}]+)\} from "(@\/registry\/dahomey\/optics\/[^"]+)";/g, (whole, list, from) => {
      const parts = list.split(",").map((n) => n.trim()).filter(Boolean);
      const local = parts.map((n) => n.split(/\s+as\s+/).pop());
      if (local.some((n) => !/^[A-Z]/.test(n))) return whole;
      names.push(...local);
      return `import { ${parts.map((n) => { const [orig, alias] = n.split(/\s+as\s+/); return `${orig} as ${alias ?? orig}Js`; }).join(", ")} } from "${from}";`;
    });
    if (!names.length) return out;
    const decl = `\nimport type { ComponentType as UntypedComponent } from "react";\n\n// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped JavaScript components\ntype Untyped = UntypedComponent<any>;\n${names.map((n) => `const ${n} = ${n}Js as Untyped;`).join("\n")}\n`;
    const lastImport = [...out.matchAll(/^import[\s\S]*?;\s*$/gm)].pop();
    const at = lastImport.index + lastImport[0].length;
    return out.slice(0, at) + decl + out.slice(at);
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry.json and the files it lists).`,
    "Only Optics' own components missing from Dahomey are listed; the shadcn/ui parts they use install with them.",
    "Previews: the demo of each docs page (app/components/<name>/page.jsx).",
  ],
};

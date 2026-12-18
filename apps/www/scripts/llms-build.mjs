/**
 * Writes what an agent reads to discover the registry, from the registry data itself:
 *
 * - public/r/registry.json: the index of EVERY item (`shadcn build` leaves the index of the last
 *   registry file it built, so `shadcn search @dahomey` and the MCP server would only see that one).
 *   Light entries (name, type, title, description, categories, dependencies): the files stay in
 *   public/r/<name>.json, which `shadcn add` and `shadcn view` read.
 * - public/llms.txt (llmstxt.org): what the registry is, how to declare it, MCP setup, the docs
 *   and one line per catalogue section.
 * - public/llms-full.txt: every item, grouped by catalogue section.
 *
 * Sections come from lib/usage/taxonomy.json (English labels from messages/en.json); an imported item
 * is filed by the `usage` its collection's meta.json gives it, any other item by its meta.category.
 *
 * Usage: node scripts/llms-build.mjs (from apps/www, after `pnpm registry:build`).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WWW = path.join(HERE, "..");

/** meta.category of items without a usage sub-section → taxonomy section (or a label of its own). */
const CATEGORY_SECTION = {
  composants: { label: "Components" },
  formulaires: { section: "formulaires" },
  affichage: { section: "affichage" },
  applications: { section: "ecrans" },
  blocs: { section: "blocs" },
  sections: { section: "blocs", label: "Marketing sections" },
  animations: { section: "effets" },
  effets: { section: "effets" },
  graphiques: { section: "graphiques" },
  donnees: { section: "donnees" },
  diagrammes: { section: "illustrations", label: "Diagrams" },
  isometriques: { section: "illustrations", label: "Isometric figures" },
  "3d": { section: "illustrations", label: "3D models" },
  avatars: { section: "avatars" },
  icons: { section: "icones-logos" },
  maps: { section: "cartes" },
  video: { section: "medias", label: "Video" },
  ressources: { section: "outils" },
};
/** Items with no meta.category, by type. */
const TYPE_LABEL = { "registry:theme": "Themes and colour scales", "registry:font": "Typography and fonts", "registry:item": "Typography and fonts" };
/** Registry files whose items carry no meta.category. */
const FILE_CATEGORY = { "registry-blocks.json": "blocs" };

/** Items served by app/r/[name] from generated data: not in the registry files, listed by pattern. */
const GENERATED_FAMILIES = [
  { pattern: "icon-<set>-<name>", what: "icons from open icon sets", example: "icon-lucide-house", page: "/icons", index: ["public/icons/data/index.json", (d) => d.total] },
  { pattern: "logo-<slug>", what: "brand logos", example: "logo-github", page: "/logos", index: ["public/logos/data/index.json", (d) => d.total] },
  { pattern: "flag-<code>", what: "country flags (ISO code)", example: "flag-bj", page: "/drapeaux", index: ["public/flags/data/index.json", (d) => d.total] },
  { pattern: "map-<id>", what: "geographic maps", example: "map-bj", page: "/cartes", index: ["public/maps/data/index.json", (d) => d.total] },
  { pattern: "sound-<slug>", what: "sound effects", example: null, page: "/sons", index: ["public/sons/data/index.json", (d) => d.total] },
  { pattern: "illu-<file>", what: "illustrations", example: null, page: "/illustrations", index: ["public/illustrations/data/index.json", (d) => d.total] },
];

const DOCS = [
  ["Installation", "/en/docs/installation", "Declare the @dahomey registry in components.json and add a first item."],
  ["Command line", "/en/docs/ligne-de-commande", "The shadcn CLI commands that work with the registry."],
  ["MCP and AI agents", "/en/docs/mcp", "Let a coding agent search and install @dahomey items through the shadcn MCP server."],
  ["Use with an AI", "/en/docs/ia", "Ready-made prompts and the MCP configuration of each client."],
  ["Themes", "/en/docs/themes", "The CSS variables the items read, and the ten Dahomey themes."],
];

const oneLine = (text) => String(text ?? "").replace(/\s+/g, " ").trim();
const kebab = (text) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Reads everything the outputs are made from. `root` is apps/www.
 * @returns {{ homepage: string, registries: {file: string, items: any[]}[], taxonomy: any, labels: Record<string,string>, usage: Map<string,string>, sources: Map<string,string>, generated: {pattern:string, what:string, example:string|null, page:string, count:number|null}[] }}
 */
export function readInputs(root = WWW) {
  const json = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
  const files = readdirSync(root)
    .filter((f) => /^registry(-[a-z0-9-]+)?\.json$/.test(f))
    .sort((a, b) => (a === "registry.json" ? -1 : b === "registry.json" ? 1 : a.localeCompare(b)));
  const registries = files.map((file) => ({ file, items: json(file).items }));
  const usage = new Map();
  const sources = new Map();
  for (const source of json("lib/imported/catalog.json")) {
    sources.set(source.id, source.name);
    const meta = path.join("lib/imported", source.id, "meta.json");
    if (!existsSync(path.join(root, meta))) continue;
    for (const item of json(meta).items) if (item.usage) usage.set(item.name, item.usage);
  }
  const generated = GENERATED_FAMILIES.map(({ index: [rel, count], ...family }) => {
    let n = null;
    try {
      n = count(json(rel)) ?? null;
    } catch {
      // Not generated in this checkout: the family is listed without a count.
    }
    return { ...family, count: n };
  });
  return { homepage: json("registry.json").homepage, registries, taxonomy: json("lib/usage/taxonomy.json"), labels: json("messages/en.json").navIds, usage, sources, generated };
}

/**
 * Every item once (the first registry file wins on a duplicate name), filed in a catalogue section.
 * @param {ReturnType<typeof readInputs>} inputs
 */
export function collectItems({ registries, taxonomy, labels, usage, sources }) {
  const subs = new Map(taxonomy.sections.flatMap((section) => section.subs.map((sub) => [sub.id, { sub, section }])));
  const label = (id, fallback) => labels[id] ?? fallback;
  const seen = new Set();
  const out = [];
  for (const { file, items } of registries) {
    for (const item of items) {
      if (seen.has(item.name)) continue;
      seen.add(item.name);
      const meta = item.meta ?? {};
      let section;
      let category;
      let href;
      const filed = subs.get(usage.get(item.name));
      if (filed) {
        section = { id: filed.section.id, label: label(filed.section.id, filed.section.label) };
        category = label(filed.sub.id, filed.sub.label);
        href = filed.sub.href ?? `/catalogue/${filed.section.slug}/${filed.sub.slug}`;
      } else {
        const fallback = CATEGORY_SECTION[meta.category ?? FILE_CATEGORY[file]];
        const target = fallback?.section && taxonomy.sections.find((s) => s.id === fallback.section);
        if (target) section = { id: target.id, label: label(target.id, target.label) };
        else {
          const own = fallback?.label ?? TYPE_LABEL[item.type] ?? "Other";
          section = { id: kebab(own), label: own };
        }
        category = fallback?.label ?? section.label;
      }
      const sourceName = meta.source ? (sources.get(meta.source) ?? meta.source) : null;
      const description = oneLine(item.description) || oneLine(meta.description);
      out.push({
        name: item.name,
        type: item.type,
        title: oneLine(item.title || meta.title || item.name),
        description: description || `${oneLine(item.title || item.name)}: ${category.toLowerCase()} item${sourceName ? ` from ${sourceName}` : ""}.`,
        hasDescription: Boolean(description),
        section,
        category,
        href,
        file,
        dependencies: item.dependencies,
        registryDependencies: item.registryDependencies,
        font: item.font,
      });
    }
  }
  return out;
}

/** Sections in taxonomy order, then the others by label; items by name. */
export function groupBySection(items, taxonomy) {
  const order = new Map(taxonomy.sections.map((s, i) => [s.id, i]));
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.section.id)) groups.set(item.section.id, { ...item.section, items: [] });
    groups.get(item.section.id).items.push(item);
  }
  return [...groups.values()]
    .sort((a, b) => (order.get(a.id) ?? 1e3) - (order.get(b.id) ?? 1e3) || a.label.localeCompare(b.label))
    .map((g) => ({ ...g, items: g.items.sort((a, b) => a.name.localeCompare(b.name)) }));
}

/** The index `shadcn search` / `list` and the MCP server read at /r/registry.json. */
export function buildIndex(items, homepage) {
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "dahomey",
    homepage,
    items: items.map((item) => ({
      name: item.name,
      type: item.type,
      title: item.title,
      description: item.description,
      categories: [...new Set([kebab(item.section.label), kebab(item.category)])],
      ...(item.dependencies?.length ? { dependencies: item.dependencies } : {}),
      ...(item.registryDependencies?.length ? { registryDependencies: item.registryDependencies } : {}),
      ...(item.font ? { font: item.font } : {}),
    })),
  };
}

const typeName = (type) => String(type).replace(/^registry:/, "");

/** public/llms.txt */
export function buildLlmsTxt({ items, groups, homepage, generated, taxonomy, labels }) {
  const url = (p) => `${homepage}${p}`;
  const lines = [
    "# Dahomey Design",
    "",
    `> A shadcn registry (\`@dahomey\`) of ${items.length} installable React items: components, marketing sections and blocks, app screens, charts, animations, illustrations, avatars and themes, plus icons, logos, flags, maps and sounds served on demand. Built for Next.js, React 19 and Tailwind CSS v4; every item is copied into your project as source with \`shadcn add\`.`,
    "",
    "Items read the shadcn CSS variables (`--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--radius`…), plus `--brand-2`, `--brand-3` and `--surface-1..3` for a few: add a Dahomey theme (`@dahomey/theme-laterite` or another `theme-*` item) if your project does not define them.",
    "",
    "## Install",
    "",
    "Declare the registry in the project's `components.json` (a shadcn project: `npx shadcn@latest init`):",
    "",
    "```json",
    "{",
    '  "registries": {',
    `    "@dahomey": "${homepage}/r/{name}.json"`,
    "  }",
    "}",
    "```",
    "",
    "Then:",
    "",
    "```bash",
    'npx shadcn@latest search @dahomey -q "pricing"   # find items (name, title, description)',
    "npx shadcn@latest view @dahomey/<name>           # read an item's files before installing",
    "npx shadcn@latest add @dahomey/<name>            # copy it into the project, with its dependencies",
    "```",
    "",
    "## MCP",
    "",
    "The shadcn CLI ships an MCP server that reads the registries declared in `components.json`: once `@dahomey` is declared, a coding agent can search, view and install items itself.",
    "",
    "```bash",
    "npx shadcn@latest mcp init --client claude   # or cursor, vscode, codex, opencode",
    "```",
    "",
    "## Docs",
    "",
    ...DOCS.map(([title, p, text]) => `- [${title}](${url(p)}): ${text}`),
    "",
    "## Registry",
    "",
    `- [Registry index](${url("/r/registry.json")}): every item (name, type, title, description, categories) as JSON; each item is at ${homepage}/r/<name>.json.`,
    `- [Full item list](${url("/llms-full.txt")}): every item as \`@dahomey/<name>\` with its title, description, type and category, grouped by section.`,
    "",
    "## Catalogue sections",
    "",
  ];
  const subsOf = new Map(taxonomy.sections.map((s) => [s.id, s.subs]));
  for (const group of groups) {
    const subs = subsOf.get(group.id);
    const first = subs?.find((sub) => group.items.some((i) => i.category === (labels[sub.id] ?? sub.label))) ?? subs?.[0];
    const href = first ? (first.href ?? `/catalogue/${taxonomy.sections.find((s) => s.id === group.id).slug}/${first.slug}`) : null;
    const categories = [...new Set(group.items.map((i) => i.category))].slice(0, 8);
    const text = `${group.items.length} item${group.items.length > 1 ? "s" : ""}: ${categories.join(", ")}${categories.length < new Set(group.items.map((i) => i.category)).size ? "…" : ""}.`;
    lines.push(href ? `- [${group.label}](${url(`/en${href}`)}): ${text}` : `- ${group.label}: ${text}`);
  }
  lines.push("", "## Generated on demand", "", "Not listed in the index; install them by name:", "");
  for (const g of generated)
    lines.push(`- \`@dahomey/${g.pattern}\`: ${g.count ? `${g.count} ` : ""}${g.what}${g.example ? `, e.g. \`@dahomey/${g.example}\`` : ""}. Browse: ${url(`/en${g.page}`)}`);
  lines.push("", "## Optional", "", `- [Home](${url("/en")}): the catalogue with live previews.`, "");
  return lines.join("\n");
}

/** public/llms-full.txt */
export function buildLlmsFull({ items, groups, homepage }) {
  const lines = [
    "# Dahomey Design: every registry item",
    "",
    `> ${items.length} items of the shadcn registry \`@dahomey\` (${homepage}/r/registry.json), grouped by catalogue section. Declare \`"@dahomey": "${homepage}/r/{name}.json"\` under \`registries\` in components.json, then \`npx shadcn@latest add @dahomey/<name>\`. Line format: \`@dahomey/<name>\` — title — description — type — category.`,
    "",
  ];
  for (const group of groups) {
    lines.push(`## ${group.label} (${group.items.length})`, "");
    for (const i of group.items) lines.push(`- \`@dahomey/${i.name}\` — ${i.title} — ${i.description} — ${typeName(i.type)} — ${i.category}`);
    lines.push("");
  }
  return lines.join("\n");
}

const FRENCH = /\b(les|des|une|pour|avec|dans|sans|qui|est|sur|aux|du)\b|[éèêàùç]/i;

/** Items an agent would struggle with: no description of their own, too short, or not in English. */
export function auditItems(items) {
  return {
    noDescription: items.filter((i) => !i.hasDescription).map((i) => i.name),
    short: items.filter((i) => i.hasDescription && i.description.length < 40).map((i) => i.name),
    french: items.filter((i) => i.hasDescription && (FRENCH.test(i.description.replace(/[«»]/g, "")) && (i.description.match(new RegExp(FRENCH.source, "gi"))?.length ?? 0) >= 3)).map((i) => i.name),
  };
}

export function build(root = WWW, { write = true } = {}) {
  const inputs = readInputs(root);
  const items = collectItems(inputs);
  const groups = groupBySection(items, inputs.taxonomy);
  const out = {
    index: buildIndex(items, inputs.homepage),
    llms: buildLlmsTxt({ ...inputs, items, groups }),
    full: buildLlmsFull({ ...inputs, items, groups }),
    audit: auditItems(items),
  };
  if (write) {
    writeFileSync(path.join(root, "public/r/registry.json"), `${JSON.stringify(out.index)}\n`);
    writeFileSync(path.join(root, "public/llms.txt"), out.llms);
    writeFileSync(path.join(root, "public/llms-full.txt"), out.full);
  }
  return { ...out, items, groups };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!existsSync(path.join(WWW, "public/r"))) throw new Error("llms: public/r is missing, run `pnpm registry:build` first");
  const { items, groups, audit } = build();
  console.log(`llms: ${items.length} items in ${groups.length} sections → public/r/registry.json, public/llms.txt, public/llms-full.txt`);
  if (audit.noDescription.length) console.log(`llms: ${audit.noDescription.length} items without a description of their own (a fallback line is written)`);
}

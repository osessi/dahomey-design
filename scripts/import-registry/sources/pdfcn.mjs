// pdfcn (https://pdfcn.dev): PDF documents written as React components (invoices, reports, tickets,
// forms…), MIT, Shadcn Labs. Read from the repository's built registry (apps/web/public/r) at the pinned
// commit below; the docs examples (apps/web/examples/takumi) are the previews.
//
// - Two rendering bases ship the same documents: Takumi (JSX → paged PDF, its primitives are plain
//   <div>/<span> with inline styles) and Forme (its own React PDF primitives). Only the Takumi base is
//   imported: its components render as HTML in a browser, so every preview is the document itself, laid
//   out offline on a sheet of paper, with no PDF engine on the site. The Forme base is the same catalogue
//   on another engine: left out as a duplicate.
// - PDF colours are print colours (the theme files): they are kept as literals, never mapped to the
//   site's CSS tokens (a PDF has no CSS variables). Sample content is French and neutral.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "0a169c96667b1dadb9f951f308b6cd9bd0d96e84";
const REPO = "https://github.com/shadcn-labs/pdfcn";
const RAW = `https://raw.githubusercontent.com/shadcn-labs/pdfcn/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/pdfcn/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "pdfcn.curation.json"), "utf8"));

const slug = (name) => name.replace(/^takumi\//, "");
const isTheme = (name) => name.startsWith("theme-");

/** The sheet each preview is laid out on, from the docs' preview config (apps/web/examples/preview-config.tsx). */
const PT = 96 / 72;
const A4 = [595, 842];
const SIZES = { badge: [595, 200], "event-ticket": [504, 252], "page-footer": [595, 300], "page-header": [595, 240], "shipping-label": [288, 432] };
const MARGINS = { divider: 30, heading: 30, link: 30, "page-break": 30, "page-footer": 30, "page-header": 30, section: 30, stack: 30, text: 30 };
function sheetOf(name, category) {
  const [w, h] = SIZES[name] ?? A4;
  const document = category !== "composants";
  return {
    width: Math.round(w * PT),
    height: Math.round(h * PT),
    margin: document ? 0 : Math.round((MARGINS[name] ?? 40) * PT),
    // A component shows on a strip of paper the height of its content; a document keeps its page.
    fit: !document && !SIZES[name],
  };
}

// ------------------------------------------------------------------ French copy

/** Strings and JSX text of a file: the only places copy is translated (never identifiers or style keys). */
const COPY_RE = /"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`|[>}][^<>{}"`();=]*(?=[<{])/g;

/**
 * Replaces each English phrase where it stands alone, inside strings and JSX text, longest first.
 * A phrase must match (the source changed otherwise), unless it starts with « ? » (optional).
 */
function translate(code, pairs, where) {
  let out = code;
  for (const [raw, to] of [...pairs].sort((a, b) => b[0].length - a[0].length)) {
    // « ? »: optional. « ! »: code that spans strings (an object literal, an import), replaced in the whole file.
    const optional = raw.startsWith("?");
    const whole = raw.startsWith("!");
    const from = optional || whole ? raw.slice(1) : raw;
    const re = new RegExp(`(?<![\\w$])${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w])`, "g");
    let hit = false;
    if (whole) {
      hit = out.includes(from);
      out = out.split(from).join(to);
    } else out = out.replace(COPY_RE, (seg) => {
      // A quoted phrase is looked up with its quotes, in the string itself.
      const next = seg.replace(re, () => ((hit = true), to));
      return next;
    });
    if (!hit && !optional) {
      if (process.env.PDFCN_LIST) console.log(`MISS ${where} :: ${from}`);
      else throw new Error(`pdfcn: copy for ${where} no longer applies: ${from}`);
    }
  }
  return out;
}

const MONTHS = { January: "janvier", February: "février", March: "mars", April: "avril", May: "mai", June: "juin", July: "juillet", August: "août", September: "septembre", October: "octobre", November: "novembre", December: "décembre" };
const SHORT = { Jan: "janv.", Feb: "févr.", Mar: "mars", Apr: "avr.", May: "mai", Jun: "juin", Jul: "juil.", Aug: "août", Sep: "sept.", Oct: "oct.", Nov: "nov.", Dec: "déc." };

/** Dates and times of the sample content, the French way: « 17 février 2026 », « 14:30 ». */
function frenchDates(code) {
  const month = Object.keys(MONTHS).join("|");
  const short = Object.keys(SHORT).join("|");
  return code
    .replace(new RegExp(`\\b(${month}) (\\d{1,2}), (\\d{4})\\b`, "g"), (_, m, d, y) => `${d} ${MONTHS[m]} ${y}`)
    .replace(new RegExp(`\\b(${short}) (\\d{1,2}), (\\d{4})\\b`, "g"), (_, m, d, y) => `${d} ${SHORT[m]} ${y}`)
    .replace(new RegExp(`"(${month}) (\\d{4})"`, "g"), (_, m, y) => `"${MONTHS[m]} ${y}"`)
    .replace(/\b(\d{1,2}):(\d{2}) (AM|PM)\b/g, (_, h, mm, ap) => `${String((Number(h) % 12) + (ap === "PM" ? 12 : 0)).padStart(2, "0")}:${mm}`);
}

/** Sample phone numbers and invoice numbers, local: « +229 01 97 01 42 », « FAC-2026-001 ». */
function localNumbers(code) {
  return code
    .replace(/(?:\+1 )?\(\d{3}\) \d{3}-(\d{2})(\d{2})/g, (_, a, b) => `+229 01 97 ${a} ${b}`)
    .replace(/\bINV-(\d{4}-\d{3,4})\b/g, "FAC-$1");
}

/** Amounts in euros, written the French way: « 1 250,00 € » rather than « $1250.00 ». */
function euros(code) {
  return code
    .replace(/\$\$\{([^`]+?)\.toFixed\(2\)\}/g, (_, e) => `\${${e}.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`)
    .replace(/\$\$\{([^`]+?)\.toLocaleString\(\)\}/g, (_, e) => `\${${e}.toLocaleString("fr-FR")} €`)
    .replace(/\$\$\{([^`{}]+?)\}/g, (_, e) => `\${${e}} €`);
}

// ------------------------------------------------------------------ the source

export default {
  id: "pdfcn",
  prefix: "pdf",
  name: "pdfcn",
  homepage: "https://pdfcn.dev",
  registryUrl: `${REPO} (apps/web/public/r, Takumi base)`,
  namespace: "@pdfcn",
  updatedAt: "2026-12-07",
  slug,
  theme: false,
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Shadcn Labs",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: "", // filled in loadIndex
  },
  page: {
    route: "pdfcn",
    title: "pdfcn",
    section: "composants",
    icon: "pdfcn",
    lead: "des documents PDF écrits en composants React : factures, rapports, billets, bons de commande, formulaires, avec leurs briques (tableaux, graphiques, signatures, codes QR) et neuf thèmes d'impression. Chaque aperçu est le document lui-même, mis en page sur sa feuille.",
  },
  preview: {
    size: "md",
    categorySize: { documents: "lg", factures: "lg", rapports: "lg", themes: "lg" },
    detailProps: { full: true },
  },
  categories: curation.categories,
  rel: undefined,
  title: (item) => curation.fr[slug(item.name)]?.[0] ?? item.title,
  describe: (d) => d,
  category: (item) => curation.category[slug(item.name)] ?? "composants",
  listed: (item) => Boolean(curation.category[slug(item.name)]),

  async loadIndex() {
    const licence = await get("LICENSE");
    this.licence.thirdParty = [
      `- Source: ${this.homepage}, repository ${REPO} at commit ${SHA}: the built registry of the Takumi base (\`apps/web/public/r/takumi/*.json\`, \`apps/web/public/r/theme-*.json\`) and the docs examples (\`apps/web/examples/takumi\`).`,
      "- Licence: MIT, « Copyright (c) 2026 Shadcn Labs » (LICENSE of the repository, reproduced below).",
      "- Used in: `registry/dahomey/pdfcn/`, installed into `components/dahomey/pdfcn/` (components in `pdf/`, documents in `pdf/blocks/`, themes in `lib/pdf-themes/`); demos in `components/imported/demos/pdfcn/` (site previews only).",
      "- Changes (every file carries a notice saying it was adapted): Dahomey paths; sample content put into French and made neutral (fictional companies and people, euros, example.com addresses, no brand); the docs' preview sizes kept, each document shown on its sheet. PDF colours stay the themes' own print colours.",
      "- Depends on takumi-pdf and @takumi-rs/helpers (MIT OR Apache-2.0, Kane Wang), installed from npm to render the PDF; their source is not copied.",
      "",
      "```text",
      licence.trimEnd(),
      "```",
    ].join("\n");
    const index = JSON.parse(await get("apps/web/public/r/registry.json"));
    const items = [];
    for (const entry of index.items) {
      // The Forme base: the same documents and components on another engine.
      if (entry.name.startsWith("forme/")) continue;
      const item = JSON.parse(await get(`apps/web/public/r/${entry.name}.json`));
      items.push({ ...entry, ...item, title: curation.fr[slug(entry.name)]?.[0] ?? entry.title, description: curation.fr[slug(entry.name)]?.[1] ?? entry.description });
    }
    return { items };
  },

  transformSource(code, { file }) {
    const rel = file.target ?? file.path;
    // The source lints with oxlint: its rule names, as ESLint knows them.
    let out = code.replace(/eslint\(nextjs\/no-img-element\)/g, "@next/next/no-img-element");
    if (curation.copy[rel]) out = translate(out, curation.copy[rel], rel);
    if (/components\/pdf\/blocks\//.test(rel)) out = euros(localNumbers(frenchDates(out)));
    return out;
  },

  // The docs example of each item, laid out on its sheet of paper (examples/preview-config.tsx).
  async demo(item) {
    const name = slug(item.name);
    const category = curation.category[name];
    let code;
    if (isTheme(name)) {
      const theme = name.replace(/^theme-/, "");
      code = [
        `import { InvoiceClassicDocument } from "@/registry/bases/takumi/blocks/invoice-classic/invoice-classic";`,
        `import { ${theme}Theme } from "@/registry/themes/${theme}";`,
        "",
        `import { withFallbacks } from "./pdf-sheet";`,
        "",
        `const Demo = () => <InvoiceClassicDocument theme={withFallbacks(${theme}Theme)} />;`,
        "export default Demo;",
      ].join("\n");
    } else {
      code = await get(`apps/web/examples/takumi/${name}.tsx`);
    }
    if (curation.demoCopy[name]) code = translate(code, curation.demoCopy[name], `demo ${name}`);
    code = localNumbers(frenchDates(code));
    const sheet = sheetOf(isTheme(name) ? "invoice-classic" : name, isTheme(name) ? "themes" : category);
    const exported = code.match(/export default (\w+);/)?.[1];
    if (!exported) throw new Error(`pdfcn: example ${name} has no default export`);
    code = code.replace(`export default ${exported};`, "");
    code += [
      `import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";`,
      "",
      `export default function Preview(props: Pick<PdfSheetProps, "full">) {`,
      `  return (`,
      `    <PdfSheet width={${sheet.width}} height={${sheet.height}} margin={${sheet.margin}} fit={${sheet.fit}} {...props}>`,
      `      <${exported} />`,
      `    </PdfSheet>`,
      `  );`,
      "}",
      "",
    ].join("\n");
    return { code, origin: `apps/web/examples/takumi/${name}.tsx` };
  },

  demoFiles: () => ({ "pdf-sheet.tsx": readFileSync(join(here, "pdfcn-sheet.tsx"), "utf8") }),

  exclude: curation.exclude,

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}: apps/web/public/r (built registry) and apps/web/examples/takumi (docs examples).`,
    "Forme base (forme/*, 46 items) not imported: the same 20 documents and 24 components rendered by another engine.",
    "New site dependency: takumi-pdf (MIT OR Apache-2.0), for its 1 kB `takumi-pdf/primitives` entry (page counters) that the page-number component imports; the WASM renderer is not bundled by the site.",
  ],
};

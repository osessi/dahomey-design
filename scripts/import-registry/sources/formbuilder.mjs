// Form Builder (https://www.shadcn-form.com): the shadcn form builder's component registry, MIT, Hasan
// Harman. Read from the repository at the pinned commit below (registry.json lists the files; their content
// is read from the repository, since the built registry is not committed).
//
// Most of its 35 items are form inputs Dahomey or an imported source already has (password, tags, phone,
// rating, multi-select, file upload, colour, emoji, date/time, signature, OTP-like masks…) or auth blocks
// wired to hosted services. Listed: what is new here — two file uploads played as a game (basketball and
// penalty shoot-out), a tree select and a masked input.
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "4fbae4ef98caa0296560e5749648305b9263f92a";
const REPO = "https://github.com/shadcn-labs/form-builder";
const RAW = `https://raw.githubusercontent.com/shadcn-labs/form-builder/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/formbuilder/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "formbuilder.curation.json"), "utf8"));

const KEEP = ["basketball-upload", "penalty-upload", "tree-select", "masked-input"];
/** shadcn primitives Dahomey has no twin for: the repository's Base UI copies, shipped with the items. */
const PARTS = ["popover", "scroll-area"];

const DUP = (what) => `duplicate: ${what}`;
const EXCLUDE = {
  autocomplete: DUP("Dahomey combobox and the imported comboboxes"),
  "location-input": DUP("country pickers already imported (country-picker)"),
  "signature-input": DUP("Dahomey signature items"),
  "signature-pad": DUP("Dahomey signature pad"),
  "credit-card": "card brand marks (Visa, Mastercard, Amex, Discover) drawn into it and gradient card faces; card-input already imported (Knowns)",
  "color-picker": DUP("vip/ui colour picker"),
  "token-input": DUP("React Aria token field, tag inputs"),
  "emoji-picker": DUP("Knowns emoji picker"),
  "transfer-list": DUP("transfer-list already imported (Helpmarq)"),
  "image-upload-dropzone": DUP("Dahomey/Hairline file upload"),
  "cron-expression-builder": DUP("cron-builder and cron-input already imported"),
  "inline-editable-field": DUP("inline-edit already imported"),
  "sortable-list-input": DUP("sortable-stack already imported (beUI)"),
  "availability-picker": DUP("availability scheduler already imported (beUI, vip/ui)"),
  "phone-input": "needs react-phone-number-input with country flags, for one item; phone fields already imported",
  "datetime-picker": "needs timescape for one item; Dahomey date and time pickers",
  "smart-datetime-input": "needs chrono-node (natural-language dates) for one item",
  "file-upload": DUP("Dahomey/Hairline file upload"),
  "tags-input": DUP("tag inputs already imported"),
  "multi-select": DUP("multi-select already imported"),
  "password-input": DUP("password inputs already imported"),
  rating: DUP("star ratings already imported"),
  "validation-schemas": "zod schema helpers for the builder, not a visual item",
  "auth-shell": "layout for the auth blocks below, all excluded",
  "shadcn-auth": "auth form wired to react-hook-form and a server route; Dahomey login screens exist",
  "clerk-auth": "wired to a hosted auth service (brand)",
  "supabase-auth": "wired to a hosted auth service (brand)",
  "firebase-auth": "wired to a hosted auth service (brand)",
  "better-auth": "wired to a third-party auth library (brand)",
  contact: "react-hook-form form; Dahomey contact blocks exist",
  newsletter: "react-hook-form form; Dahomey newsletter blocks exist",
};

export default {
  id: "formbuilder",
  prefix: "fb",
  name: "Form Builder",
  homepage: "https://www.shadcn-form.com",
  registryUrl: `${REPO} (registry.json)`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2025 Hasan Harman",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: "",
  },
  page: {
    route: "form-builder",
    title: "Form Builder",
    section: "composants",
    icon: "formbuilder",
    lead: "ce que le générateur de formulaires shadcn apporte et que Dahomey n'avait pas : deux dépôts de fichiers joués comme un jeu (tir au panier, tirs au but), un sélecteur arborescent et un champ à masque de saisie. Ses autres champs doublent ceux du site.",
  },
  preview: { size: "md", interactive: true, categorySize: { envois: "lg" }, categoryWidth: { champs: 380, envois: 460 } },
  categories: curation.categories,
  title: (item) => curation.fr[item.name]?.[0] ?? item.title,
  describe: (d) => d,
  category: (item) => curation.category[item.name] ?? "champs",
  listed: (item) => KEEP.includes(item.name),
  exclude: EXCLUDE,
  equivalents: { button: "button", input: "input" },

  async loadIndex() {
    const licence = await get("LICENSE");
    this.licence.thirdParty = [
      `- Source: ${this.homepage}, repository ${REPO} at commit ${SHA}: \`registry.json\` and the files it lists (\`components/ui\`), and the docs demos (\`components/components\`, \`components/funny\`).`,
      "- Licence: MIT, « Copyright (c) 2025 Hasan Harman » (LICENSE of the repository, reproduced below).",
      "- Used in: `registry/dahomey/formbuilder/`, installed into `components/dahomey/formbuilder/`; demos in `components/imported/demos/formbuilder/` (site previews only).",
      "- Changes (every file carries a notice saying it was adapted): Dahomey paths and tokens; Dahomey's button and input in place of shadcn's; the commentary and labels of the two upload games in French.",
      "",
      "```text",
      licence.trimEnd(),
      "```",
    ].join("\n");
    const index = JSON.parse(await get("registry.json"));
    const items = [];
    for (const entry of index.items) {
      if (EXCLUDE[entry.name]) {
        items.push({ ...entry, files: [] });
        continue;
      }
      const files = [];
      for (const f of entry.files) files.push({ ...f, target: f.path, content: await get(f.path) });
      const [title, description] = curation.fr[entry.name] ?? [entry.title, entry.description];
      items.push({ ...entry, title, description, files });
    }
    for (const name of PARTS) {
      const path = `components/ui/${name}.tsx`;
      items.push({ name, type: "registry:ui", title: name, description: "", dependencies: ["@base-ui/react"], files: [{ path, target: path, type: "registry:ui", content: await get(path) }] });
    }
    return { items };
  },

  transformSource(code, { file }) {
    const key = file.target ?? file.path;
    let out = code;
    for (const [from, to] of curation.copy[key] ?? []) {
      if (!out.includes(from)) throw new Error(`formbuilder: copy for ${key} no longer applies: ${from}`);
      out = out.split(from).join(to);
    }
    return out;
  },

  async demo(item) {
    const code = DEMOS[item.name];
    return code ? { code, origin: "components/__demo__.tsx" } : null;
  },

  reportNotes: [`Read at commit ${SHA} of ${REPO}. No new dependency.`],
};

const SAMPLE = `const sample = () => new File(["Bon pour accord."], "devis-atlantique-fret.pdf", { type: "application/pdf" });`;

const DEMOS = {
  "basketball-upload": `import * as React from "react";
import { BasketballUpload, type BasketballUploadHandle } from "@/components/ui/basketball-upload";

${SAMPLE}

export default function Demo() {
  const hoop = React.useRef<BasketballUploadHandle>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  React.useEffect(() => {
    hoop.current?.add([sample()]);
  }, []);
  return (
    <div className="flex w-full justify-center">
      <BasketballUpload ref={hoop} value={files} onValueChange={setFiles} multiple />
    </div>
  );
}
`,
  "penalty-upload": `import * as React from "react";
import { PenaltyUpload, type PenaltyUploadHandle } from "@/components/ui/penalty-upload";

${SAMPLE}

export default function Demo() {
  const goal = React.useRef<PenaltyUploadHandle>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  React.useEffect(() => {
    goal.current?.add([sample()]);
  }, []);
  return (
    <div className="flex w-full justify-center">
      <PenaltyUpload ref={goal} value={files} onValueChange={setFiles} multiple />
    </div>
  );
}
`,
  "tree-select": `import * as React from "react";
import { type TreeOption, TreeSelect } from "@/components/ui/tree-select";

const options: TreeOption[] = [
  { id: "atlantique", label: "Atlantique", children: [{ id: "cotonou", label: "Cotonou" }, { id: "ouidah", label: "Ouidah" }] },
  { id: "oueme", label: "Ouémé", children: [{ id: "porto-novo", label: "Porto-Novo" }, { id: "adjohoun", label: "Adjohoun" }] },
  { id: "zou", label: "Zou", children: [{ id: "abomey", label: "Abomey" }, { id: "bohicon", label: "Bohicon" }] },
];

export default function Demo() {
  const [value, setValue] = React.useState<string[]>(["ouidah"]);
  return (
    <div className="w-full max-w-xs">
      <TreeSelect options={options} value={value} onChange={setValue} />
    </div>
  );
}
`,
  "masked-input": `import * as React from "react";
import { MaskedInput } from "@/components/ui/masked-input";

export default function Demo() {
  const [value, setValue] = React.useState("0197001234");
  return (
    <label className="flex w-full max-w-xs flex-col gap-1.5 text-sm">
      <span className="font-medium">Téléphone</span>
      <MaskedInput mask="99 99 99 99 99" value={value} onValueChange={setValue} />
      <span className="text-xs text-muted-foreground">Format : 01 97 00 12 34</span>
    </label>
  );
}
`,
};

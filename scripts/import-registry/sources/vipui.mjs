// vip/ui (vip-ui.dev): 292 registry items. Imported here: the components (registry:ui) and the
// full-page blocks; the 67 charts are their own collection (sources/vipcharts.mjs), the colour
// scales and themes feed the « Thèmes et palettes » page and the fonts the « Typographie » page.
//
// Every item keeps its registry dependencies, so a block installs the vip/ui components it is built
// from. What the catalogue lists is curated (sources/vipui.items.json): the parts other items
// install (shared helpers, and components Dahomey already ships under another name: button, card,
// select…) stay installable but are not listed; the rest is listed with a French title, or left
// out with the reason.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { swapPictures } from "../lib/demo-media.mjs";
import { fetchText } from "../lib/fetch.mjs";
import { SEGMENTED_CONTROL, dataTableOnV8 } from "./vipui-rewrites.mjs";
import { RAW, ROSETTE_KIT, SHA, TV_KIT, licence, unmappedIcons, usesRosette, usesTv, vipTransform } from "./vipui-kit.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const HOMEPAGE = JSON.parse(readFileSync(join(here, "../../../apps/www/registry.json"), "utf8")).homepage;
const cache = join(here, "../.cache/vipui/repo");
/** keep: name → [French title, French description]; drop: name → why it is left out. */
const CURATION = JSON.parse(readFileSync(join(here, "vipui.items.json"), "utf8"));

/** Docs demos with another name than `<item>-demo.tsx`. */
const DEMO_FILE = {
  button: "button-variants-demo",
  "animated-number": "animated-number-basic-demo",
  "text-area": "text-area-basic-demo",
  "text-field": "text-field-basic-demo",
};

/** Demos written here: the docs one shows code whose import paths the importer would rewrite. */
const DEMO_OVERRIDE = {
  "color-picker": `import { ColorArea, ColorSlider, SliderTrack } from "react-aria-components";
import { ColorField } from "@/components/vip-ui/color-field";
import { ColorPicker } from "@/components/vip-ui/color-picker";
import { ColorSwatch } from "@/components/vip-ui/color-swatch";
import { ColorThumb } from "@/components/vip-ui/color-thumb";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/vip-ui/input-group";

// The picker's panel, shown open: the same parts the popover holds.
export default function ColorPickerDemo() {
  return (
    <ColorPicker defaultValue="#c4521a">
      <div className="grid w-64 gap-3 rounded-xl border border-border bg-card p-3">
        <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness" className="aspect-square w-full rounded-lg ring-1 ring-inset ring-foreground/20">
          <ColorThumb />
        </ColorArea>
        <ColorSlider colorSpace="hsb" channel="hue" aria-label="Hue" className="py-0.5">
          <SliderTrack className="relative h-5 rounded-full ring-1 ring-inset ring-foreground/20">
            <ColorThumb className="top-1/2" />
          </SliderTrack>
        </ColorSlider>
        <div className="flex items-center gap-2">
          <ColorSwatch className="size-8 shrink-0 rounded-md" />
          <ColorField aria-label="Hex" size="sm" className="min-w-0 flex-1">
            <InputGroup>
              <InputGroupAddon aria-hidden="true">Hex</InputGroupAddon>
              <InputGroupInput className="min-w-0 font-mono tabular-nums" />
            </InputGroup>
          </ColorField>
        </div>
      </div>
    </ColorPicker>
  );
}
`,
  "code-block": `import { CodeBlock, CodeBlockActions, CodeBlockBody, CodeBlockHeader, CodeBlockTitle } from "@/components/vip-ui/code-block";

const CODE = [
  "export function formatPrice(amount: number, currency = \\"XOF\\") {",
  "  return new Intl.NumberFormat(\\"fr-FR\\", { style: \\"currency\\", currency }).format(amount);",
  "}",
].join("\\n");

export default function CodeBlockDemo() {
  return (
    <CodeBlock code={CODE} language="tsx" className="w-full max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>price.ts</CodeBlockTitle>
        <CodeBlockActions />
      </CodeBlockHeader>
      <CodeBlockBody />
    </CodeBlock>
  );
}
`,
};

/** npm packages the site does not carry (only demos use them). @zag-js and embla-carousel are carried since round 2 (owner's go). */
const NOT_CARRIED = ["embla-carousel-autoplay", "@tanstack/highlight"];

/** Components on @zag-js rewritten on React Aria and motion (sources/vipui-rewrites.mjs), same props. */
const REWRITTEN = {
  "segmented-control": { code: SEGMENTED_CONTROL, dependencies: ["react-aria-components", "tailwindcss-react-aria-components", "motion", "tailwind-variants"] },
};

/** Brand names and the author's sites in sample copy, made neutral. */
const neutral = (code) =>
  code
    .replace(/\bVisa\b(?= ?[•·*])/g, "Card")
    .replace(/(["'>]\s*)Visa(\s*["'<])/g, "$1Card$2")
    .replace(/\bMastercard\b/g, "Card")
    .replace(/https:\/\/vip-ui\.dev\/blocks\/images\/([\w-]+)\.webp/g, "https://images.unsplash.com/vip-$1")
    .replace(/vip-ui\.dev/g, "example.com")
    .replace(/Ada Lovelace/g, "Awa Dossou")
    .replace(/Connect Google Calendar/g, "Connect your calendar")
    .replace(/Google Calendar is/g, "Your calendar is")
    .replace(/Google Meet/g, "Video call")
    .replace(/Okta, Entra ID, or Google Workspace/g, "your identity provider")
    .replace(/supports Google and Microsoft sign-in/g, "supports sign-in with a work account")
    .replace(/send to Slack/g, "send to team chat")
    .replace(/in Slack before/g, "in team chat before")
    .replace(/Each Slack alert/g, "Each chat alert")
    .replace(/the Slack workspace/g, "the team chat")
    .replace(/The Slack connect button/g, "The chat connect button")
    .replace(/and Slack messages/g, "and chat messages")
    .replace(/a Slack thread/g, "a chat thread")
    .replace(/\bSlack\b/g, "Chat")
    .replace(/"Figma file"/g, '"Design file"')
    .replace(/ with Afterpay/g, "")
    .replace(/Zapier bridge/g, "Automation bridge")
    .replace(/fastmail\.com/g, "mail.example")
    .replace(/ada@company\.com/g, "awa@company.com")
    // files-01 draws the Figma logo for design files: a design pen instead (trademark).
    .replace(/import \{ FigmaMark \} from "\.\/brand-marks";/, 'import { PenTool as FigmaMark } from "lucide-react";');

/** The demo's default export, wrapped with a hidden heading naming the item. */
function withHeading(code, title) {
  let name = code.match(/export\s+default\s+function\s+([A-Z]\w*)/)?.[1];
  if (name) code = code.replace(/export\s+default\s+function\s+/, "function ");
  else {
    name = code.match(/export\s+function\s+([A-Z]\w*Demo)\b/)?.[1];
    if (!name) return code;
    code = code.replace(new RegExp(`export\\s+function\\s+${name}\\b`), `function ${name}`);
  }
  return `${code.trimEnd()}\n\nexport default function TitledPreview() {\n  return (\n    <>\n      <h2 className="sr-only">${title.replace(/[<>{}]/g, "")}</h2>\n      <${name} />\n    </>\n  );\n}\n`;
}

let index = null;
let needed = new Set();

/** An item's whole tree of vip/ui registry dependencies. */
function closure(names) {
  const byName = new Map(index.items.map((e) => [e.name, e]));
  const seen = new Set();
  const visit = (n) => {
    if (seen.has(n)) return;
    seen.add(n);
    for (const d of byName.get(n)?.registryDependencies ?? []) visit(d.replace("https://vip-ui.dev/r/", "").replace(/\.json$/, ""));
  };
  for (const n of names) visit(n);
  return seen;
}

const isChart = (name) => /^chart-/.test(name);
const isBlock = (entry) => entry.type === "registry:block" && !isChart(entry.name);

const BLOCK_CATEGORY = {
  dashboard: "tableaux",
  data: "tableaux",
  ai: "pages-ia",
  authentication: "connexion",
  onboarding: "accueil",
  settings: "reglages",
  marketing: "marketing",
  content: "marketing",
  commerce: "commerce",
  finance: "commerce",
  scheduling: "agenda",
  workspace: "espace",
  developer: "espace",
  travel: "agenda",
};
const UI_CATEGORY = {
  actions: "actions",
  ai: "ia",
  collections: "listes",
  "date-color": "dates",
  "display-layout": "affichage",
  feedback: "etats",
  forms: "formulaires",
  "motion-effects": "animations",
  navigation: "actions",
  overlays: "fenetres",
  "app-shell": "affichage",
};
const COLOUR = /^color-/;

export default {
  id: "vipui",
  prefix: "vip",
  name: "vip/ui",
  homepage: "https://vip-ui.dev",
  registryUrl: `${RAW}/public/r/registry.json`,
  itemUrl: (name) => `${RAW}/public/r/${name}.json`,
  sourceUrls: ["https://vip-ui.dev/r/"],
  updatedAt: "2026-12-04",
  licence: licence(
    "`registry/dahomey/vipui/` (components in `ui/`, blocks in `blocks/`, helpers in `kit/`), installed into `components/dahomey/vipui/`; demos in `components/imported/demos/vipui/` (site previews only).",
  ),
  theme: false,
  scheme: "light",
  page: {
    route: "vip-ui",
    title: "vip/ui",
    section: "composants",
    icon: "vipui",
    lead: "composants accessibles sur React Aria (couleurs, dates, listes, arbres, visite guidée, interfaces IA) et pages d'application complètes : tableaux de bord, réglages, commerce, agenda. Chaque bloc installe les composants dont il est fait et suit les jetons du thème.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: { tableaux: "lg", "pages-ia": "lg", connexion: "lg", accueil: "lg", reglages: "lg", marketing: "lg", commerce: "lg", agenda: "lg", espace: "lg" },
    categoryFrame: Object.fromEntries(["tableaux", "pages-ia", "connexion", "accueil", "reglages", "marketing", "commerce", "agenda", "espace"].map((c) => [c, [1280, 820]])),
    categoryWidth: { formulaires: 340, dates: 360, couleurs: 320, listes: 360, etats: 420, ia: 520, affichage: 480, animations: 420, fenetres: 480, actions: 420 },
  },
  categories: {
    couleurs: "Couleurs",
    dates: "Dates et heures",
    formulaires: "Formulaires",
    listes: "Listes et arbres",
    actions: "Actions et barres d'outils",
    affichage: "Affichage",
    etats: "États et progression",
    fenetres: "Visites guidées",
    ia: "Interfaces IA",
    animations: "Effets animés",
    tableaux: "Tableaux de bord",
    "pages-ia": "Pages IA",
    connexion: "Connexion et inscription",
    accueil: "Premiers pas",
    reglages: "Réglages",
    marketing: "Pages marketing",
    commerce: "Commerce et finance",
    agenda: "Agenda et réservations",
    espace: "Espace de travail",
  },
  rel(file) {
    const t = (file.target ?? file.path).replace(/^@?components\//, "").replace(/^@components\//, "");
    if (t.startsWith("vip-ui/")) return `ui/${t.slice("vip-ui/".length)}`;
    return t; // blocks/<name>/…, charts/…
  },
  title: (item) => CURATION.keep[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  category(item) {
    if (isBlock(item)) return BLOCK_CATEGORY[item.categories?.[0]] ?? "espace";
    if (COLOUR.test(item.name)) return "couleurs";
    return UI_CATEGORY[item.categories?.[0]] ?? "affichage";
  },
  onIndex(i) {
    index = i;
    const listed = i.items.filter((e) => CURATION.keep[e.name]).map((e) => e.name);
    needed = closure(listed);
  },
  skip(entry) {
    if (isChart(entry.name)) return "a chart: imported with the vip/ui charts (sources/vipcharts.mjs)";
    if (entry.type === "registry:theme") return "a colour scale or theme: on the « Thèmes et palettes » page, not a component";
    if (entry.type === "registry:font") return "a font: on the « Typographie » page, not a component";
    if (entry.type === "registry:item" || entry.type === "registry:base") return "project setup (base theme, typography stylesheet): Dahomey has its own";
    if (CURATION.drop[entry.name]) return CURATION.drop[entry.name];
    const carried = (e) => (REWRITTEN[e.name] ? null : (e.dependencies ?? []).map((d) => d.replace(/@[^@/]+$/, "")).find((d) => NOT_CARRIED.includes(d)));
    const dep = carried(entry);
    if (dep) return `needs ${dep}, which the site does not carry`;
    if (!CURATION.keep[entry.name] && !needed.has(entry.name)) {
      const part = [...closure([entry.name])].map((n) => index.items.find((e) => e.name === n)).find((e) => e && carried(e));
      if (part) return `builds on ${part.name}, which needs ${carried(part)} (not carried by the site)`;
      return "a Dahomey primitive or an item another collection already lists, and no listed item installs it";
    }
    return null;
  },
  listed: (item) => Boolean(CURATION.keep[item.name]),
  prepare(item) {
    if (item.name === "files-01") item.files = item.files.filter((f) => !/brand-marks\.tsx$/.test(f.path));
    const rewrite = REWRITTEN[item.name];
    if (rewrite) {
      item.files = [{ ...item.files[0], content: rewrite.code }];
      item.dependencies = rewrite.dependencies;
    }
    // vip/ui's typography stylesheet is Dahomey's `typographie` item (registry-typography.json).
    if (item.registryDependencies?.includes("https://vip-ui.dev/r/typography.json"))
      item.registryDependencies = item.registryDependencies.map((d) => (d === "https://vip-ui.dev/r/typography.json" ? `${HOMEPAGE}/r/typographie.json` : d));
    if (item.name === "data-table") {
      item.files = item.files.map((f) => ({ ...f, content: dataTableOnV8(f.content) }));
      item.dependencies = (item.dependencies ?? []).map((d) => (d.startsWith("@tanstack/react-table") ? "@tanstack/react-table@^8.21.3" : d));
    }
    const curated = CURATION.keep[item.name];
    if (curated) [item.title, item.description] = curated;
    // The setup note shadcn prints: vip/ui's links and preview notes go, paths follow Dahomey's folder.
    if (item.docs)
      item.docs = item.docs
        .replace(/\s*(?:Docs|Preview): https?:\/\/vip-ui\.dev\S*/g, "")
        .replace(/\s*The preview uses .*?\.(?=\s|$)/g, "")
        .replace(/components\/blocks\//g, "components/dahomey/__F__/blocks/")
        .replace(/components\/charts\//g, "components/dahomey/__F__/charts/")
        .replace(/__F__/g, "vipui")
        .trim();
    const code = item.files.map((f) => f.content ?? "").join("\n");
    const missing = unmappedIcons(code);
    if (missing.length) return `icons without a lucide equivalent in the map (${missing.join(", ")})`;
    item.dependencies = (item.dependencies ?? [])
      .map((d) => (d.startsWith("@tanstack/react-table") ? d : d.replace(/@\^?[\d.]+$/, "")))
      .filter((d) => d !== "@phosphor-icons/react" && d !== "tailwind-variants");
    if (/@phosphor-icons\/react/.test(code) && !item.dependencies.includes("lucide-react")) item.dependencies.push("lucide-react");
    if (usesTv(code)) item.dependencies.push("class-variance-authority", "clsx", "tailwind-merge");
    // The utils helper merges classes: clsx and tailwind-merge, which every shadcn project has.
    if (item.name === "utils") item.dependencies = ["clsx", "tailwind-merge"];
    item.dependencies = [...new Set(item.dependencies)];
    // The Tailwind plugin is declared once in the item's css; the keyframes it ships stay.
    return null;
  },
  transformSource: (code, { item } = {}) => {
    // A soft glow behind the answer-search icon: removed (no glows).
    code = code
      .replace(/"radial-gradient\(50% 50% at 50% 50%[^"]*"/g, '"none"')
      .replace(/"radial-gradient\(closest-side, color-mix\(in oklab, var\(--primary\)[^"]*"/g, '"none"')
      .replace(/\s*bg-\[radial-gradient\(120%_90%_at_50%_0%,var\(--card\),transparent_70%\)\]/g, "");
    // A button's name contains what it shows (WCAG 2.5.3): the avatar's name, the visible « Search ».
    code = code
      // (the avatar inside names the account menu button: no aria-label hiding its initials)
      .replace(/\s+aria-label="Account menu"([\s\S]{0,120}?<Avatar name=")/g, "$1")
      .replace(/(variant="outline"\s+onPress=\{\(\) => setOpen\(true\)\}\s+)aria-label="Search"\s+/, "$1");
    // Contrast: small muted text keeps the full muted colour; text on a picked accent colour is white.
    code = code
      .replace(/(?<![\w-])text-muted-foreground\/\d{2}(?![\w-])/g, "text-muted-foreground")
      .replace(/text-background("[^>]*?style=\{\{ backgroundColor: (?:color|swatch) \}\})/g, "text-white$1")
      // An alert's title follows a page's h1 directly: it is a level-2 heading.
      .replace(/<h3(\s[^>]*?data-slot="alert-title")/g, "<h2$1")
      .replace(/(data-slot="alert-title"[\s\S]{0,400}?)<\/h3>/g, "$1</h2>");
    // A block is a page section inside the app's own layout: no second <main> landmark.
    code = code.replace(/<main(\s|>)/g, "<div$1").replace(/<\/main>/g, "</div>");
    if (item && isBlock(item)) {
      const topic = item.name.replace(/-\d+$/, "");
      // Several blocks share a page: their navigation landmarks get distinct names, a bare <aside> is a plain box.
      code = code
        .replace(/(<nav\b[^>]*?aria-label=")(Site|Settings|Main)(")/g, `$1$2, ${topic}$3`)
        .replace(/<aside(\s|>)/g, "<div$1")
        .replace(/<\/aside>/g, "</div>")
        .replace(/href="\/blocks(?:\/[\w-]+)?"/g, 'href="#"')
        // A brand name hidden on phones stays readable to screen readers.
        .replace(/className="hidden (text-sm font-semibold tracking-\[-0\.02em\]) sm:inline"/g, 'className="sr-only $1 sm:not-sr-only sm:inline"');
    }
    const { code: out } = vipTransform(neutral(swapPictures(neutral(code))));
    return out;
  },
  extraFiles: [
    { rel: "kit/tv.ts", title: "tv() and cn() (Dahomey, on class-variance-authority and tailwind-merge)", content: TV_KIT, addTo: (item) => item.files.some((f) => usesTv(f.content ?? "")) },
    { rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => usesRosette(f.content ?? "")) },
  ],
  // The preview: a component plays its docs demo; a block renders its page.
  async demo(item) {
    if (isBlock(item)) {
      const entry = item.meta?.entry;
      if (!entry) return null;
      const spec = `@/components/blocks/${item.name}/${entry.file.replace(/\.tsx$/, "")}`;
      return `import { ${entry.component} } from "${spec}";\n\nexport default function Demo() {\n  return (\n    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">\n      <${entry.component} />\n    </div>\n  );\n}\n`;
    }
    if (DEMO_OVERRIDE[item.name]) return DEMO_OVERRIDE[item.name];
    const file = DEMO_FILE[item.name] ?? `${item.name}-demo`;
    const code = await fetchText(`${RAW}/src/components/docs/${file}.tsx`, cache).catch(() => null);
    // The docs import the components from @/components/ui/: their place in the registry is vip-ui/.
    return code && code.replace(/(["'])@\/components\/ui\//g, "$1@/components/vip-ui/");
  },
  transformDemo: (code, { item } = {}) => {
    // A component's preview starts with its title as a hidden level-2 heading, so the headings inside follow in order.
    if (item && !isBlock(item)) code = withHeading(code, item.title);
    const { code: out } = vipTransform(neutral(swapPictures(code)));
    return out
      .replace(/@\/kit\/rosette/g, "@/registry/dahomey/vipui/kit/rosette")
      .replace(/@\/kit\/tv/g, "@/registry/dahomey/vipui/kit/tv");
  },
  // Sample pictures of the lightbox demo: Dahomey's own renders in place of drawn landscapes.
  demoFiles: () => ({ "photo-art.tsx": PHOTO_ART }),
  demoOnly: true,
  exclude: {},
  reportNotes: [
    `Source: the registry served from the repository at commit ${SHA.slice(0, 7)} (public/r), identical to https://vip-ui.dev/r on the day of the import. Demos: the docs demos of the same commit (src/components/docs/<item>-demo.tsx).`,
    "React Aria Components is kept as a dependency (Apache-2.0): 70 of the 122 components are built on it, and every block installs some of them. The Tailwind plugin tailwindcss-react-aria-components (Apache-2.0) is declared in each item's css, as vip/ui does, and added once to the site's stylesheet; on elements without data-rac it keeps Tailwind's native variants (compiled CSS compared before and after).",
    "Not added: @phosphor-icons/react (icons swapped for lucide-react, sources/vipui.icons.json, 217 icons reviewed by hand, check marks become Dahomey's rosette) and tailwind-variants (replaced by `ui/tv.ts`, a helper on class-variance-authority and tailwind-merge with the same tv()/cn() API). Items on @zag-js or embla-carousel are left out.",
    "Tokens: vip/ui's success → brand-3, warning → primary, highlight → a 6 % foreground tint, card and inset shadows removed (Dahomey separates surfaces by tint), floating panels keep a hairline ring; easing and animation tokens are written out in the classes, the keyframes travel in each item's css.",
    "Curation (sources/vipui.items.json): components that are Dahomey primitives or already imported elsewhere (button, card, select, dialog, data table, command palette, date pickers, animated number…) stay installable for the blocks that need them, but are not listed. Listed items carry a French title and description.",
    "Sample copy: fictional companies (Acme Store, Northwind, Fernway…) stay; card brand names become « Card »; the block picture served from vip-ui.dev is a Dahomey render.",
  ],
};

/** The lightbox demo's pictures: Dahomey renders (public/demo-media), same shape as vip/ui's photo-art. */
const PHOTO_ART = `export interface Photo {
  id: string;
  name: string;
  alt: string;
  caption: string;
  src: string;
  width: number;
  height: number;
}

const photo = (id: string, name: string, alt: string, caption: string) => ({ id, name, alt, caption, src: \`/demo-media/render-\${id}.webp\`, width: 1200, height: 900 });

export const photos: Photo[] = [
  photo("calabash", "Calabash", "A carved calabash on a plain ground.", "Carved calabash, studio light"),
  photo("djembe", "Djembe", "A djembe drum with its rope tension.", "Djembe, side light"),
  photo("mask", "Mask", "A wooden mask in soft light.", "Wooden mask, soft light"),
  photo("jar", "Jar", "A clay jar with a narrow neck.", "Clay jar, morning light"),
  photo("kora", "Kora", "A kora with its long neck and strings.", "Kora, studio light"),
  photo("stool", "Stool", "A carved wooden stool.", "Carved stool, evening light"),
];
`;

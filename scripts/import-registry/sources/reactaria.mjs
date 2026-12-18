// React Aria (https://react-aria.adobe.com): Adobe's headless component library, Apache-2.0. Dahomey's
// primitives are on Base UI, and React Aria Components is already a site dependency (vip/ui), so only
// what Dahomey does not have yet is imported, from the library's own styled code:
//   - the Tailwind starter kit (starters/tailwind/src): the components the listed items are built from,
//     installable but not listed (Dahomey already ships buttons, fields, selects, calendars…);
//   - the docs' examples gallery (packages/dev/s2-docs/pages/react-aria/examples) and the docs examples
//     of the components (international and custom calendar systems).
//
// Listed (what no Dahomey item or imported source does): a range calendar in the world's calendar
// systems, a 4-5-4 fiscal calendar, a text field that turns #tags and @mentions into tokens as you type,
// swipeable tabs driven by scroll snapping and a scroll timeline, and a photo library (virtualised
// waterfall grid, album tree, drag and drop between them, view transitions).
//
// - Licence: Apache-2.0, LICENSE of github.com/adobe/react-spectrum (« Copyright 2019 Adobe »), with its
//   NOTICE.txt, both reproduced in THIRD_PARTY.md. Every file says it was adapted (header).
// - Everything is read at the pinned commit below.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, TV_KIT } from "./vipui-kit.mjs";

export const SHA = "04dc5c366c3015488f26852a005f1dc3bcc58bae";
const REPO = "https://github.com/adobe/react-spectrum";
const RAW = `https://raw.githubusercontent.com/adobe/react-spectrum/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/reactaria/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "reactaria.curation.json"), "utf8"));

const ST = "starters/tailwind/src/";
const EX = "packages/dev/s2-docs/pages/react-aria/examples/";
const DOCS = "packages/dev/s2-docs/pages/react-aria/";

// ------------------------------------------------------------------ what is imported

/**
 * name → files ([repository path, rel]), the source items it needs, its npm packages, its category.
 * A path starting with « kit: » is a Dahomey helper (tv(), the rosette), not a file of the repository.
 */
const ITEMS = {
  // Starter kit parts: installed with the listed items, not listed (Dahomey has its own primitives).
  utils: { files: [[`${ST}utils.ts`, "ui/utils.ts"], ["kit:tv", "ui/tv.ts"]], npm: ["react-aria-components", "clsx", "tailwind-merge"], type: "registry:lib" },
  button: { files: [[`${ST}Button.tsx`, "ui/button.tsx"]], needs: ["utils"] },
  field: { files: [[`${ST}Field.tsx`, "ui/field.tsx"]], needs: ["utils"] },
  popover: { files: [[`${ST}Popover.tsx`, "ui/popover.tsx"]], needs: ["utils"] },
  "list-box": { files: [[`${ST}ListBox.tsx`, "ui/list-box.tsx"], ["kit:rosette", "ui/rosette.tsx"]], needs: ["utils"], npm: ["lucide-react"] },
  select: { files: [[`${ST}Select.tsx`, "ui/select.tsx"]], needs: ["field", "list-box", "popover", "utils"], npm: ["lucide-react"] },
  calendar: { files: [[`${ST}Calendar.tsx`, "ui/calendar.tsx"]], needs: ["button", "utils"], npm: ["lucide-react"] },
  "token-field": { files: [[`${ST}TokenField.tsx`, "ui/token-field.tsx"]], needs: ["field", "utils"] },
  // Listed.
  "range-calendar": { files: [[`${ST}RangeCalendar.tsx`, "ui/range-calendar.tsx"]], needs: ["button", "calendar", "utils"], npm: ["lucide-react", "@internationalized/date"], listed: "dates", type: "registry:ui" },
  "fiscal-calendar": { files: [["docs:fiscal", "fiscal-calendar.tsx"]], needs: ["calendar"], npm: ["@internationalized/date"], listed: "dates" },
  "auto-token-field": { files: [["story:tokens", "auto-token-field.tsx"]], needs: ["token-field"], listed: "formulaires" },
  "swipeable-tabs": {
    files: ["Tabs", "TabList", "Tab", "TabPanel", "TabSelectionIndicator", "TabPanelCarousel"].map((n) => [`${EX}${n}.tsx`, `swipeable-tabs/${kebab(n)}.tsx`]),
    needs: ["utils"],
    listed: "navigation",
  },
  "photo-library": {
    files: [
      ...["App", "PhotoGrid", "PhotoDetail", "Sidebar"].flatMap((n) => [[`${EX}photos/${n}.tsx`, `photo-library/${kebab(n)}.tsx`], [`${EX}photos/${n}.css`, `photo-library/${kebab(n)}.css`]]),
      [`${EX}photos/albums.json`, "photo-library/albums.json"],
      ["data:photos", "photo-library/photos.json"],
    ],
    npm: ["react-aria-components", "lucide-react"],
    listed: "applications",
    type: "registry:block",
  },
};

function kebab(name) {
  return name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}

// ------------------------------------------------------------------ files that are not plain repository files

/** The docs' « Custom calendar systems » example (Calendar page): the 4-5-4 fiscal calendar, as a component. */
async function fiscalCalendar() {
  const mdx = await get(`${DOCS}Calendar.mdx`);
  const block = mdx.split("### Custom calendar systems")[1]?.match(/```tsx render\n([\s\S]*?)```/)?.[1];
  if (!block) throw new Error("Calendar.mdx: the custom calendar example moved");
  const code = block
    .replace(/^"use client";\n/, "")
    .replace(/\/\/\/- (begin|end) (collapse|highlight) -\/\/\/\n?/g, "")
    .replace(/[ \t]*\/\/\/- (begin|end) (collapse|highlight) -\/\/\/\n?/g, "")
    .replace("export default function Example()", "export function FiscalCalendar()")
    .replace("class Custom454 extends", "export class Custom454 extends");
  return `"use client";\n${code}`;
}

/** The starter's TokenField story « AutoTokenize »: the tokenizing value and the field, as a component. */
async function autoTokenField() {
  const story = await get("starters/tailwind/stories/TokenField.stories.tsx");
  const cls = story.match(/class TokenizingFieldValue[\s\S]*?\n}\n/)?.[0];
  const example = story.match(/export const AutoTokenize = \(args: any\) => \(([\s\S]*?)\n\);/)?.[1];
  if (!cls || !example) throw new Error("TokenField.stories.tsx: the AutoTokenize story moved");
  return [
    `"use client";`,
    `import {type TokenFieldSegment, TokenFieldValue} from 'react-aria-components/TokenField';`,
    `import {Token, TokenField, type TokenFieldProps} from './TokenField';`,
    "",
    `export ${cls}`,
    "/** The story's field: #tags and @mentions in the text become tokens as you type. */",
    `export function AutoTokenField(args: Omit<TokenFieldProps, 'children'>) {\n  return (${example}\n  );\n}\n`,
  ].join("\n");
}

/** Sample photos: Dahomey's own pictures (public/demo-media) in place of the Unsplash photos and their photographers. */
function photosJson() {
  const out = curation.photos.map(([file, width, height, album, place, description]) => ({
    id: file.replace(/^.*\//, "").replace(/\.\w+$/, ""),
    urls: { small: `/demo-media/${file}`, regular: `/demo-media/${file}` },
    width,
    height,
    description,
    username: place,
    album,
  }));
  return `${JSON.stringify(out, null, 2)}\n`;
}

async function content(path) {
  if (path === "kit:tv") return TV_KIT;
  if (path === "kit:rosette") return ROSETTE_KIT;
  if (path === "docs:fiscal") return fiscalCalendar();
  if (path === "story:tokens") return autoTokenField();
  if (path === "data:photos") return photosJson();
  if (path.endsWith("albums.json")) return `${JSON.stringify(curation.albums, null, 2)}\n`;
  return get(path);
}

/** Where a virtual file sits in the starter, so relative imports resolve. */
const virtualPath = { "kit:tv": `${ST}tv.ts`, "kit:rosette": `${ST}rosette.tsx`, "docs:fiscal": `${ST}FiscalCalendar.tsx`, "story:tokens": `${ST}AutoTokenField.tsx`, "data:photos": `${EX}photos/photos.json` };

// ------------------------------------------------------------------ style: Dahomey's look

/** Starter specifics the generic mapping cannot know, applied before it (class names still Tailwind's). */
function beforeTheme(code) {
  return (
    code
      // tailwind-variants → the tv() helper on tailwind-merge (same API); starter aliases → the starter's files.
      .replace(/from ['"]tailwind-variants['"]/g, `from '@/${ST}tv'`)
      .replace(/from ['"](?:tailwind|vanilla)-starter\/(\w+)['"]/g, (_, n) => `from '@/${ST}${n}'`)
      // Check marks are Dahomey's rosette.
      .replace(/import \{Check\} from 'lucide-react';/, `import {Rosette as Check} from './rosette';`)
      // Floating panels: Dahomey's popover surface with a hairline, no shadow, no frosted glass, no entry animation library.
      .replace(/bg-white dark:bg-neutral-900\/70 dark:backdrop-blur-2xl dark:backdrop-saturate-200 forced-colors:bg-\[Canvas\] shadow-2xl rounded-xl/, "bg-popover text-popover-foreground forced-colors:bg-[Canvas] rounded-xl")
      .replace(/\s*isEntering: \{\s*true: '[^']*'\s*\},\s*isExiting: \{\s*true: '[^']*'\s*\}\s*/, "\n    isEntering: {\n      true: 'motion-safe:animate-[ra-pop-in_150ms_ease-out]'\n    }\n  ")
      // Text on a filled accent: the accent's own foreground.
      .replace(/(bg-blue-600[^'"\n]*?)text-white/g, "$1text-primary-foreground")
      .replace(/(bg-(?:red|blue)-[6-9]00[^'"\n]*?)text-white/g, "$1text-primary-foreground")
      .replace(/text-white([^'"\n]*?bg-blue-600)/g, "text-primary-foreground$1")
      // Selected rows in a list keep a light rule between them: on the accent, its foreground.
      .replace(/bg-white\/20 forced-colors:bg-\[HighlightText\]/g, "bg-primary-foreground/20 forced-colors:bg-[HighlightText]")
  );
}

/** After the generic mapping: house corrections. */
function afterTheme(code, rel) {
  let out = code
    // Buttons: hover and press darken the accent instead of mapping every shade to the same token.
    .replace(/bg-primary hover:bg-primary pressed:bg-primary/g, "bg-primary hover:bg-primary/90 pressed:bg-primary/80")
    .replace(/bg-destructive hover:bg-destructive pressed:bg-destructive/g, "bg-destructive hover:bg-destructive/90 pressed:bg-destructive/80")
    // Outlines drawn white on the accent stay readable on it.
    .replace(/outline-background\s+forced-colors:outline-\[HighlightText\]/g, "outline-primary-foreground forced-colors:outline-[HighlightText]")
    // Faint (disabled, outside the month) text in a light-scheme kit: a muted tint, readable in both modes.
    .replace(/text-background\/70/g, "text-muted-foreground/50")
    // Sticky headers: an opaque surface, no frosted glass.
    .replace(/bg-surface-2\/60 backdrop-blur-md supports-\[-moz-appearance:none\]:bg-surface-2/g, "bg-surface-2")
    // `dark:` leftovers: the tokens already follow the mode.
    .replace(/ dark:[\w:/[\]-]+(?=[\s'"`])/g, "")
    // The pending spinner draws in the button's text colour.
    .replace(/'light-dark\(black, white\)'\s*:\s*'white'/, "'currentColor'\n                    : 'currentColor'")
    .replace(/className="w-4 h-4 text-background animate-spin"/, 'className="w-4 h-4 animate-spin"');
  if (rel === "ui/list-box.tsx") {
    // An empty interface is its supertype (lint): the same type, as an alias.
    out = out.replace(/interface ListBoxProps<T> extends (Omit<AriaListBoxProps<T>, 'layout' \| 'orientation'>) \{\}/, "type ListBoxProps<T> = $1;");
  }
  if (rel === "swipeable-tabs/tab-selection-indicator.tsx") {
    // Hooks run in the same order on every render: the id is taken before the early return.
    out = out.replace(/(  let state = useContext\(TabListStateContext\);\n)(  if \(!state\) return null;\n\n)(  \/\/ Generate keyframes for each tab using CSS anchor positioning\.\n)(  let animationId = useId\(\);\n)/, "$1$4$2$3");
  }
  if (rel === "ui/token-field.tsx") {
    // Token text in the accent, brought towards the text colour so it reads on its tint (WCAG AA) in both modes.
    out = out.replace("bg-primary/15 text-primary ", "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_55%,var(--foreground))] ");
  }
  if (rel === "ui/list-box.tsx") {
    // A compound for submenu triggers (isOpen), which a list box item never is: Dahomey's tv() only takes declared variants.
    out = out.replace(/,\n  compoundVariants: \[\n    \{\n      isFocused: false,\n      isOpen: true,[\s\S]*?\n  \]\n\}\);/, "\n});");
  }
  if (rel === "swipeable-tabs/tab.tsx" || rel === "swipeable-tabs/tab-selection-indicator.tsx") {
    // The selection pill inverts the text under it (mix-blend-difference): it must stay pure white to do so.
    out = out.replace(/bg-surface-1( rounded-full mix-blend-difference| forced-color-adjust-none rounded-full mix-blend-difference)/g, "bg-white$1");
  }
  return out;
}

// ------------------------------------------------------------------ the photo library: scoped class names, Dahomey tokens

const PHOTO_CLASSES = ["app", "layout", "toolbar-Button", "toolbar-Slider", "toolbar-SearchField", "toolbar", "sidebar-TreeItem", "sidebar-Tree", "sidebar", "chevron", "photo-grid", "photo-item", "photo-container", "photo-transition", "photo-detail", "photo-info", "drag-preview", "drag-button"];
const scoped = (c) => `rap-${c}`;

/** light-dark(light, dark) pairs of the photo library's CSS → one Dahomey token (the tokens already change with the mode). */
const LIGHT_DARK = {
  "black, white": "var(--foreground)",
  "white, #111": "var(--background)",
  "#eee, #222": "var(--border)",
  "#fdfdfd, #1d1d1d": "var(--surface-1)",
  "#ddd, #333": "var(--surface-2)",
  "#cdcdcd, #3a3a3a": "var(--surface-3)",
  "#bbb, #444": "var(--input)",
  "#ccc, #666": "var(--input)",
  "#666, #aaa": "var(--muted-foreground)",
  "white, black": "var(--background)",
  "#444, #ccc": "var(--foreground)",
  "#ddd, #222": "var(--surface-2)",
};

function photoCss(code) {
  let out = code.replace(/light-dark\(([^()]+)\)/g, (whole, pair) => {
    const token = LIGHT_DARK[pair.trim()];
    if (!token) throw new Error(`reactaria: no Dahomey token for light-dark(${pair})`);
    return token;
  });
  out = out
    // Dahomey sets the mode; the app does not follow the system's.
    .replace(/\n\s*color-scheme: light dark;/, "")
    .replace(/font: 1rem system-ui;/, "font: 1rem var(--font-sans);")
    .replace(/font-family: system-ui;/g, "font-family: var(--font-sans);")
    // Surfaces by tint, radii 6/8/12.
    .replace(/border: 1px solid var\(--border\);\n\s*border-radius: 10px;/, "border-radius: 12px;")
    // The selected album and drop targets follow the theme's accent.
    .replace(/(&\[data-selected\] \{\n\s*)background: var\(--foreground\);\n(\s*)color: var\(--background\);/, "$1background: var(--primary);\n$2color: var(--primary-foreground);")
    .replace(/outline: 2px solid dodgerblue;/g, "outline: 2px solid var(--primary);")
    .replace(/background: rgb\(from dodgerblue r g b \/ 0\.4\);/g, "background: color-mix(in srgb, var(--primary) 25%, transparent);")
    // The dragged stack: no shadow, the count in the accent.
    .replace(/\n\s*box-shadow: 0px 0px 8px rgb\(0 0 0 \/ 0\.5\);/, "")
    .replace(/border: 1px solid white;/, "border: 1px solid var(--background);")
    .replace(/background: red;\n(\s*)color: white;/, "background: var(--primary);\n$1color: var(--primary-foreground);")
    // The drag handle on a photo.
    .replace(/background: white;\n(\s*)color: black;/, "background: var(--background);\n$1color: var(--foreground);")
    .replace(/border-color: black;\n(\s*)outline: 2px solid white;/, "border-color: var(--foreground);\n$1outline: 2px solid var(--background);")
    .replace(/view-transition-name: photo;/g, "view-transition-name: rap-photo;")
    // The sidebar's title is a level-2 heading in a page (the page has its own h1).
    .replace(/\n(\s*)h1 \{/, "\n$1h2 {")
    .replace(/#toggle-sidebar/g, "#rap-toggle-sidebar");
  for (const c of PHOTO_CLASSES) out = out.replace(new RegExp(`\\.${c}(?![\\w-])`, "g"), `.${scoped(c)}`);
  return out;
}

function photoTsx(code) {
  let out = code
    .replace(/className="([\w\s-]+)"/g, (whole, list) => `className="${list.split(/\s+/).map((c) => (PHOTO_CLASSES.includes(c) ? scoped(c) : c)).join(" ")}"`)
    .replace(/classList\.(add|remove)\('photo-transition'\)/g, "classList.$1('rap-photo-transition')")
    .replace(/id="toggle-sidebar"/g, 'id="rap-toggle-sidebar"');
  for (const [from, to] of curation.photoCopy) {
    if (!out.includes(from)) continue;
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ the source

export default {
  id: "reactaria",
  prefix: "ra",
  name: "React Aria",
  homepage: "https://react-aria.adobe.com",
  registryUrl: `${REPO} (starters/tailwind, docs examples)`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "Apache-2.0",
    copyright: "Copyright 2019 Adobe",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: "", // filled in loadIndex: the licence text and the NOTICE, read at the pinned commit
  },
  scheme: "light",
  page: {
    route: "react-aria",
    title: "React Aria",
    section: "composants",
    icon: "reactaria",
    lead: "ce que la bibliothèque accessible d'Adobe apporte et que Dahomey n'avait pas : calendriers du monde et calendrier fiscal, champ qui transforme #mots-clés et @mentions en jetons, onglets à balayer et une photothèque complète. Ses autres composants doublent nos primitives : ils s'installent avec ces éléments sans être listés.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: { applications: "lg" },
    categoryFrame: { applications: [960, 860] },
    categoryWidth: { dates: 360, formulaires: 420, navigation: 420 },
  },
  categories: {
    dates: "Dates et calendriers",
    formulaires: "Formulaires",
    navigation: "Navigation",
    applications: "Applications",
  },
  rel: (file) => file.rel,
  title: (item) => curation.fr[item.name]?.[0] ?? item.title,
  describe: (d) => d,
  category: (item) => ITEMS[item.name]?.listed ?? "formulaires",
  listed: (item) => Boolean(ITEMS[item.name]?.listed),

  async loadIndex() {
    const [licenceText, notice] = await Promise.all([get("LICENSE"), get("NOTICE.txt")]);
    this.licence.thirdParty = [
      `- Source: ${this.homepage}, repository ${REPO} at commit ${SHA}: the Tailwind starter kit (\`starters/tailwind/src\`, \`starters/tailwind/stories/TokenField.stories.tsx\`), the docs' examples gallery (\`packages/dev/s2-docs/pages/react-aria/examples\`: swipeable tabs, photo library) and the « Custom calendar systems » example of \`packages/dev/s2-docs/pages/react-aria/Calendar.mdx\`.`,
      "- Licence: Apache License 2.0, LICENSE of the repository (« Copyright 2019 Adobe »). The repository's NOTICE.txt is reproduced below, as section 4(d) of the licence asks.",
      "- Used in: `registry/dahomey/reactaria/`, installed into `components/dahomey/reactaria/` (starter components in `ui/`, the swipeable tabs in `swipeable-tabs/`, the photo library in `photo-library/`); demos in `components/imported/demos/reactaria/` (site previews only).",
      "- Changes (every changed file carries a notice saying it was adapted): Dahomey paths; Tailwind colours mapped to Dahomey's tokens (accent → --primary, neutrals → surfaces, text and borders; `dark:` classes dropped, the tokens follow the mode); popovers on Dahomey's popover surface without shadow, frosted glass or the tw-animate-css entry classes; tailwind-variants replaced by Dahomey's `tv()` helper on tailwind-merge (`ui/tv.ts`); the list's check mark replaced by Dahomey's rosette (`ui/rosette.tsx`); the photo library's CSS class names prefixed with `rap-`, its light-dark() colours mapped to Dahomey's tokens, its drag shadow removed, its Unsplash photos replaced by Dahomey's own pictures and its albums and copy put into French; the fiscal calendar and the tokenizing field turned from docs and story snippets into components; French sample copy.",
      "- Depends on React Aria Components and @internationalized/date (Apache-2.0, Adobe) and the Tailwind plugin tailwindcss-react-aria-components (Apache-2.0, Adobe), installed from npm; their source is not copied.",
      "",
      "### NOTICE.txt (adobe/react-spectrum)",
      "",
      "```text",
      notice.trimEnd(),
      "```",
      "",
      "### Apache License 2.0 (adobe/react-spectrum, LICENSE)",
      "",
      "```text",
      licenceText.trimEnd(),
      "```",
    ].join("\n");
    const items = [];
    for (const [name, spec] of Object.entries(ITEMS)) {
      const files = [];
      for (const [path, rel] of spec.files) {
        files.push({ path: virtualPath[path] ?? path, rel, type: /\.(css|json)$/.test(rel) || spec.type === "registry:lib" ? "registry:lib" : "registry:ui", content: await content(path) });
      }
      const [title, description] = curation.fr[name] ?? [name, ""];
      items.push({
        name,
        type: spec.type ?? "registry:ui",
        title,
        description,
        dependencies: [...new Set(["react-aria-components", "tailwindcss-react-aria-components", ...(spec.npm ?? [])])],
        registryDependencies: spec.needs ?? [],
        css: { "@plugin tailwindcss-react-aria-components": {}, ...(name === "popover" ? POP_IN : {}) },
        files,
      });
    }
    return { items };
  },

  transformSource(code, { file }) {
    if (file.rel.startsWith("photo-library/") && file.rel.endsWith(".css")) return photoCss(code);
    let out = beforeTheme(code);
    if (file.rel.startsWith("photo-library/") && file.rel.endsWith(".tsx")) out = photoTsx(out);
    for (const [from, to] of curation.copy[file.rel] ?? []) {
      if (!out.includes(from)) throw new Error(`reactaria: copy for ${file.rel} no longer applies: ${from}`);
      out = out.split(from).join(to);
    }
    return out;
  },
  transformFile: (code, { rel }) => afterTheme(code, rel),

  // Each listed item plays its docs or story example, with French sample copy.
  async demo(item) {
    const code = curation.demos[item.name];
    if (!code) return null;
    // Written as if it sat in the starter's folder, so its relative imports name the starter's files.
    return { code: code.join("\n"), origin: `${ST}__demo__.tsx` };
  },
  transformDemo: (code) => afterTheme(code, ""),

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}: starters/tailwind (src, TokenField story), the docs examples gallery and Calendar.mdx.`,
    "React Aria Components 1.23.0, @internationalized/date and tailwindcss-react-aria-components are already site dependencies (vip/ui): nothing is added to package.json's dependencies.",
    "Starter components (button, field, popover, list box, select, calendar, token field) are installed with the listed items and not listed: Dahomey has its own primitives for them.",
    "Not imported, duplicates of Dahomey primitives or of imported sources: the other 50 starter components (AlertDialog, Breadcrumbs, Checkbox(Group), Color* ×8 (vip/ui color picker, wheel, swatch picker, field), ComboBox, CommandPalette, DateField, DatePicker, DateRangePicker, Dialog, Disclosure(Group), DropZone, FieldButton, Form, GridList, Link, Menu, Meter, Modal, NavigationTree, NumberField, ProgressBar, ProgressList, RadioGroup, SearchField, Separator, Sheet, Slider, Switch, Table (Dahomey data-table: sort, resize, reorder, virtualised), Tabs, TagGroup, TextField, TimeField, Toast, ToggleButton(Group), Toolbar, Tooltip, Tree, Wizard), and 5 of the 7 gallery examples: kanban (devl kanban-board, vip/ui kanban-01 on the same React Aria drag and drop), iOS list (beUI swipeable-list, Glint swipe-action), emoji picker (Knowns emoji-picker), ripple button (Taut p-button-1/7), CRUD plant table (Dahomey data-table + filter-bar, vip/ui customers/orders blocks).",
  ],
};

/** The popover's entry, written out (the starter uses tw-animate-css classes the site does not carry). */
const POP_IN = { "@keyframes ra-pop-in": { from: { opacity: "0", transform: "translateY(-2px)" }, to: { opacity: "1", transform: "none" } } };

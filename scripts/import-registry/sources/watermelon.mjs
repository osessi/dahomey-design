// Watermelon UI: 1,178 registry items. Four families:
//   - the shadcn-style variants (components/watermelon/accordion-1 … tooltip-15), self-contained
//     examples on Base UI primitives, which map onto Dahomey's own primitives;
//   - the animated components (fund-widget, dock…), each in two flavours: the original with
//     hard-coded colours and a theme-ready `-base` twin. The `-base` one is imported, under the plain name;
//   - the watermelon-ui items (src/components/watermelon-ui): section blocks (hero, footer, bento…)
//     and widgets;
//   - dashboards, templates and pages: multi-file apps.
// Code credited to another library (SkiperUI, Aceternity UI, Material UI, AlignUI Pro, Animate UI,
// Origin UI) is left out, and so is anything that carries Watermelon's own brand or pictures.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { stockVideo, swapPictures } from "../lib/demo-media.mjs";
import { fetchText } from "../lib/fetch.mjs";
import { COMPAT, PREVIEW_OPEN_KIT } from "./watermelon-compat.mjs";

/** watermelon-platform (demos, credits) and watermellon-registry (platform-sync map), pinned. */
const PLATFORM_SHA = "f811fd4d9132069a63c96ad66d176bf3353aef30";
const REGISTRY_SHA = "86052b8fd12bc19bf3bac07625a7f93736c42b17";
const PLATFORM = `https://raw.githubusercontent.com/WatermelonCorp/watermelon-platform/${PLATFORM_SHA}`;
const REGISTRY = `https://raw.githubusercontent.com/WatermelonCorp/watermellon-registry/${REGISTRY_SHA}`;
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/watermelon/repo");

/**
 * Credits read in the platform's docs (src/data/contents/**.mdx, `inspiredByName` / `inspiredBy`).
 * Designers (nitishkmrk, Maxim Kuznetsov) are visual inspiration and stay; another component library does not.
 */
const CREDITED = {
  "command-search": "SkiperUI",
  "uniswap-dialog": "SkiperUI",
  "gooey-menu": "SkiperUI",
  "aave-swap-component": "SkiperUI",
  "family-receive-button": "SkiperUI",
  "family-receive-component": "SkiperUI (the family-receive-button component)",
  "family-wallet": "SkiperUI",
  "tooltip-navbar": "SkiperUI",
  "vertical-tooltip-navbar": "SkiperUI",
  "minimal-carousel": "SkiperUI",
  "ai-input-001": "SkiperUI (« Skiper Input 001 » in its copy)",
  "ai-input-002": "SkiperUI (« Skiper Input 001 » in its copy)",
  "shimmer-button": "Aceternity UI",
  "floating-input": "Material UI",
  "calendar-21": "Origin UI (links to originui.com/calendar-date-picker)",
  ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`navigation-${i + 1}`, "AlignUI Pro, a paid library"])),
};

/**
 * watermelon-ui items built on Animate UI's primitives and hooks (getStrictContext, useControlledState,
 * useIsInView, useDataState…) or named after its components: Animate UI's code, credited to another library.
 */
const ANIMATE_UI = /getStrictContext|useControlledState|useDataState|useIsInView|useAutoHeight|animate-ui/;
const ANIMATE_UI_NAMES = ["management-bar", "notification-list", "pin-list", "playful-todolist", "radial-intro", "radial-nav", "share-button", "user-presence-avatar", "motion-carousel", "flip-card", "ripple", "liquid", "flip", "copy", "icon", "github-stars", "github-stars-wheel", "cursor", "code", "code-tabs", "files", "theme-toggler", "use-auto-height", "use-controlled-state", "use-data-state", "use-is-in-view", "get-strict-context"];

/**
 * Icon packages the site does not carry. Their icons are swapped for lucide-react equivalents
 * (sources/watermelon.icons.json, reviewed by hand: same meaning, same weight of line);
 * an item that shows a brand logo icon is left out.
 */
const ICON_PACKAGES = ["react-icons", "@hugeicons/react", "@hugeicons/core-free-icons", "hugeicons-react", "@tabler/icons-react", "@aliimam/icons"];
/** The variants kept after review, with their catalogue title and description, and why the others go. */
const DEMO_FAILS = (() => {
  try {
    return JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "watermelon.checks.json"), "utf8")).demoFails ?? [];
  } catch {
    return [];
  }
})();
const VARIANTS = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "watermelon.variants.json"), "utf8"));
const ICON_MAP = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "watermelon.icons.json"), "utf8"));
const ICON_IMPORT = /import\s*(type\s*)?\{([^}]*)\}\s*from\s*["'](react-icons\/\w+|@hugeicons\/core-free-icons|@tabler\/icons-react|@aliimam\/icons|hugeicons-react)["'];?/g;

/** The brand-logo icons an item's code imports, if any. */
function brandIcons(code) {
  const found = [];
  for (const m of code.matchAll(ICON_IMPORT)) {
    for (const part of m[2].split(",")) {
      const name = part.trim().split(/\s+as\s+/)[0].replace(/^type\s+/, "");
      if (name && ICON_MAP[`${m[3]}:${name}`] === "BRAND") found.push(name);
    }
  }
  return found;
}

/** Third-party icon imports → lucide-react, keeping each local name, so the markup does not change. */
function swapIcons(code) {
  const sized = new Set(); // react-icons size from the font (1em); lucide draws 24 px unless told
  let out = code.replace(ICON_IMPORT, (whole, type, list, pkg) => {
    const specs = [];
    for (const part of list.split(",")) {
      const [name, alias] = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/);
      if (!name) continue;
      const local = alias ?? name;
      const target = ICON_MAP[`${pkg}:${name}`];
      if (!target || target === "BRAND") return whole; // left for the type check, or refused by prepare
      specs.push(target === local ? target : `${target} as ${local}`);
      if (pkg.startsWith("react-icons/")) sized.add(local);
    }
    return specs.length ? `import { ${specs.join(", ")} } from "lucide-react";` : "";
  });
  out = out
    .replace(/import\s*\{\s*IconType\s*\}\s*from\s*["']react-icons["'];?/g, 'import type { LucideIcon as IconType } from "lucide-react";')
    .replace(/import\s*type\s*\{\s*IconType\s*\}\s*from\s*["']react-icons["'];?/g, 'import type { LucideIcon as IconType } from "lucide-react";')
    .replace(/import\s*\{\s*HugeiconsIcon\s*\}\s*from\s*["']@hugeicons\/react["'];?\n?/g, "")
    // <HugeiconsIcon icon={Search01Icon} size={16} /> → <Search01Icon size={16} />
    .replace(/<HugeiconsIcon(\s+)icon=\{(\w+)\}/g, "<$2$1");
  for (const local of sized) {
    out = out.replace(new RegExp(`<${local}\\b([^>]*?)(/?)>`, "g"), (tag, attrs, slash) =>
      /\bsize=|className=["'{][^"'}]*\b(?:size-|w-|h-)/.test(attrs) ? tag : `<${local} size="1em"${attrs}${slash}>`,
    );
  }
  // Tabler's `stroke` is lucide's `strokeWidth` (lucide's `stroke` is a colour).
  out = out.replace(/(<Icon[A-Z]\w*\b[^>]*?)\bstroke=\{/g, "$1strokeWidth={");
  return out;
}

/** A check mark is Dahomey's rosette: lucide's check icons become the kit's Rosette (same props). */
const CHECKS = ["Check", "CheckIcon", "CircleCheck", "CircleCheckIcon", "CheckCircle", "CheckCircle2", "CircleCheckBig", "BadgeCheck", "CheckCircleIcon"];
function rosettes(code) {
  let used = false;
  const out = code.replace(/import\s*\{([^}]*)\}\s*from\s*["']lucide-react["'];?/g, (whole, list) => {
    const keep = [];
    const ros = [];
    for (const part of list.split(",")) {
      const t = part.trim();
      if (!t) continue;
      const [name, alias] = t.split(/\s+as\s+/);
      if (CHECKS.includes(name)) ros.push(alias ?? name);
      else keep.push(t);
    }
    if (!ros.length) return whole;
    used = true;
    return [keep.length ? `import { ${keep.join(", ")} } from "lucide-react";` : "", ...ros.map((l) => `import { Rosette as ${l} } from "@/kit/rosette";`)].filter(Boolean).join("\n");
  });
  return { code: out, used };
}

/** npm packages the site does not carry: items that need them are left out rather than adding them. */
const NOT_CARRIED = ["@aliimam/logos", "next-themes", "@number-flow/react", "react-day-picker", "react-hook-form", "@hookform/resolvers", "radix-ui", "react-router-dom", "@dnd-kit/core", "react-payment-inputs", "input-otp", "@floating-ui/react", "shiki", "qrcode.react", "little-date", "use-mask-input", "react-aria-components", "tunnel-rat", "vaul", "react-slick", "slick-carousel", "zustand", "@fontsource/geist", "@fontsource/geist-mono", "@fontsource/instrument-serif"];
const needsMissing = (deps = []) => deps.find((d) => NOT_CARRIED.includes(d) || d.startsWith("@radix-ui/") || d.startsWith("@dnd-kit/"));

/**
 * shadcn primitives the variants use that Dahomey does not ship and that need no Radix:
 * the platform's own copies (shadcn, MIT), shipped with the items that use them, on Dahomey's button.
 */
const PLATFORM_PRIMITIVES = ["alert", "native-select", "pagination", "breadcrumb", "skeleton", "spinner", "empty"];
/** All the primitives shipped with the items: the platform's Radix-free ones, and those rewritten on Base UI (watermelon-compat.mjs). */
const PRIMITIVES = [...PLATFORM_PRIMITIVES, ...Object.keys(COMPAT)];
const usesPrimitive = (code, n) => new RegExp(`@/components/(?:base-ui|ui)/${n}["']`).test(code);
const primitiveCode = Object.fromEntries(
  await Promise.all(
    PLATFORM_PRIMITIVES.map(async (n) => {
      let code = await fetchText(`${PLATFORM}/src/components/base-ui/${n}.tsx`, cache);
      code = code.replace(/@\/components\/base-ui\/button/g, "@/components/dahomey/button");
      if (n === "breadcrumb")
        // Radix's Slot only serves `asChild`: a plain link here.
        code = code.replace(/import \{ Slot \} from "radix-ui"\n/, "").replace("const Comp = asChild ? Slot.Root : \"a\"", "const Comp = \"a\"\n  void asChild");
      if (n === "pagination")
        // Radix's asChild on Button → the button's classes on the link itself; the current page is tonal.
        code = code
          .replace('import { Button } from "@/components/dahomey/button"', 'import { buttonVariants, type ButtonProps } from "@/components/dahomey/button"')
          .replace('Pick<React.ComponentProps<typeof Button>, "size">', 'Pick<ButtonProps, "size">')
          .replace(/<Button\s+asChild\s+variant=\{isActive \? "outline" : "ghost"\}\s+size=\{size\}\s+className=\{cn\(className\)\}\s*>\s*<a([\s\S]*?)\/>\s*<\/Button>/, '<a$1className={cn(buttonVariants({ variant: isActive ? "tonal" : "ghost", size }), className)} />');
      return [n, code];
    }),
  ),
);
Object.assign(primitiveCode, COMPAT);

/** react-use-measure's hook, rewritten on ResizeObserver: the same [ref, bounds] pair. */
const USE_MEASURE_KIT = `"use client";

import { useCallback, useEffect, useState } from "react";

export type RectReadOnly = { x: number; y: number; width: number; height: number; top: number; right: number; bottom: number; left: number };
const EMPTY: RectReadOnly = { x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0 };

/** The element's box, kept current as it resizes. Call as \`const [ref, bounds] = useMeasure()\`. */
export default function useMeasure(_options?: { debounce?: number | { scroll: number; resize: number }; scroll?: boolean; polyfill?: unknown; offsetSize?: boolean }): [(element: Element | null) => void, RectReadOnly] {
  const [element, setElement] = useState<Element | null>(null);
  const [bounds, setBounds] = useState<RectReadOnly>(EMPTY);
  const ref = useCallback((node: Element | null) => setElement(node), []);
  useEffect(() => {
    if (!element) return;
    const read = () => {
      const r = element.getBoundingClientRect();
      setBounds({ x: r.x, y: r.y, width: r.width, height: r.height, top: r.top, right: r.right, bottom: r.bottom, left: r.left });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return [ref, bounds];
}
`;

/** Primitives a preview shows open (non-modal popups). */
const OPENABLE = ["popover", "dropdown-menu", "hover-card"];

/** Dahomey's rosette as a drop-in for a check icon: an eight-lobed outline with its check, in currentColor. */
const ROSETTE_KIT = `import type { SVGProps } from "react";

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
export function Rosette({ size = 24, strokeWidth = 2, absoluteStrokeWidth, className, ...props }: RosetteProps) {
  void absoluteStrokeWidth;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d={ROSETTE} />
      <path d="M8.4 12.2l2.4 2.4 4.8-5.1" />
    </svg>
  );
}
`;

/** Dahomey primitives with the shadcn (Base UI) API Watermelon's variants are written against. */
const EQUIVALENTS = ["button", "badge", "card", "input", "textarea", "label", "kbd", "accordion", "avatar", "checkbox", "radio-group", "switch", "table", "tabs", "tooltip", "select", "dialog", "toast"];

/** Source paths → paths in our folder: variants and animated components at the root, watermelon-ui in ui/, apps in their own folder. */
function rel(file) {
  const p = file.path.replace(/^\.\//, "");
  if (p.startsWith("components/watermelon/")) return p.slice("components/watermelon/".length);
  if (p.startsWith("src/components/watermelon-ui/")) return `ui/${p.slice("src/components/watermelon-ui/".length)}`;
  if (file.target?.startsWith("components/watermelon/")) return file.target.slice("components/watermelon/".length);
  return p.replace(/^src\//, "");
}

/** The prefix of a variant (accordion-12 → accordion), or of a watermelon-ui item (hero-31 → hero). */
const family = (name) => name.replace(/-0*\d+$/, "");

/** One sub-category per primitive, so variants of different uses never mix. */
const CATEGORY_OF_FAMILY = {
  accordeons: ["accordion", "collapsible"],
  alertes: ["alert", "alert-dialog"],
  avatars: ["avatar"],
  badges: ["badge"],
  fils: ["breadcrumb"],
  boutons: ["button"],
  groupes: ["button-group"],
  calendriers: ["calendar", "date-picker"],
  cartes: ["card"],
  cases: ["checkbox"],
  recherche: ["combobox"],
  tableaux: ["table", "data-table"],
  dialogues: ["dialog", "sheet"],
  menus: ["dropdown-menu", "popover"],
  saisie: ["form", "input-mask", "input-otp", "input"],
  pagination: ["pagination"],
  radios: ["radio-group", "radiogroup"],
  selects: ["select"],
  notifications: ["sonner"],
  interrupteurs: ["switch"],
  onglets: ["tabs"],
  textes: ["textarea"],
  infobulles: ["tooltip"],
};
const SECTIONS = ["hero", "footer", "bento", "cta", "faq", "pricing", "feature", "testimonials", "team", "stats", "newsletter", "contact", "blog", "career", "announcement", "integrations", "error", "auth", "navigation", "notification", "widget", "file-upload"];

let index = null;
/** Registry name → its folder in the platform (watermellon-registry's platform-sync.json). */
const sync = JSON.parse(await fetchText(`${REGISTRY}/platform-sync.json`, cache));

/** Real people (well-known developers, the author) as sample users, testimonials or avatars. */
const REAL_PEOPLE = /Guillermo Rauch|Lee Robinson|Dan Abramov|Kent C\. Dodds|Evan You|Theo Browne|Sindre Sorhus|Linus Torvalds|Hansson|Jeremy Ashkenas|Addy Osmani|Ali Imam|aliimam|\/ali\.jpg|Vansh Patel|github\.com\/(?:rauchg|gaearon|yyx990803|addyosmani|torvalds|dhh|t3dotgg|jashkenas|sindresorhus|shadcn|vanshpatel)\b/i;
/** Brand logos fetched at view time (social sign-in buttons, integration grids): trademarks. */
const BRAND_LOGOS = /api\.iconify\.design\/(?:logos|simple-icons)|Continue with (?:Google|Apple|Facebook|GitHub)/;

/** Pictures from hosts the shared swap does not know (Pinterest, DiceBear's API) go the same way: a Dahomey render. */
const pictures = (code) => swapPictures(code.replace(/https:\/\/(?:i\.pinimg\.com|api\.dicebear\.com)\/[^"'`\s)]*/g, (u) => `https://picsum.photos/${u.length}${u.slice(-12).replace(/\W/g, "")}`));

/** Brand names in sample copy, made neutral. */
const neutral = (code) =>
  code
    .replace(/Claude 4\.5 Sonnet Thinking/g, "Reasoning model")
    .replace(/Billing via Stripe/g, "Billing by card")
    .replace(/Google Meet/g, "Video call")
    .replace(/Google Pay/g, "Mobile wallet")
    .replace(/Apple Pay/g, "Card on file")
    .replace(/Tagged you in Figma/g, "Tagged you in the design file")
    .replace(/GPT[ -]?\d+(?:\.\d+)?(?: Codex)?(?: Max)?/g, "Code model")
    .replace(/watermelon\.png/g, "cover.png")
    .replace(/https?:\/\/watermelon-ui\.com\/?/g, "https://example.com/")
    .replace(/Sarah Connor/g, "Sarah Mensah")
    .replace(/iOS Shortcuts Guide/g, "Shortcuts guide")
    .replace(/(["'>])Next\.js(["'<])/g, "$1Frontend$2");

/** A shadcn-style variant: components/watermelon/<primitive>-<n>, or watermelon-ui's own numbered ones (avatar-01…). */
const isVariant = (item) => {
  const name = item.originalName ?? item.name;
  const path = item.files?.[0]?.path ?? item.files?.[0] ?? "";
  if (path.startsWith("components/watermelon/")) return /-\d+$/.test(name) && !isAnimated(plain(name));
  return path.startsWith("src/components/watermelon-ui/") && !sync[name] && /^(accordion|alert|alert-dialog|avatar|badge|breadcrumb|button|radiogroup)-\d+$/.test(name);
};

/** Variants that are, look and behave like something Dahomey already ships: skipped, with what they duplicate. Filled from the contact sheets. */
const DUPLICATES = {
  "alert-16": "alert-1 (the same plain message alert)",
  "avatar-5": "Dahomey's avatar (an initials circle)",
  "avatar-6": "Dahomey's avatar (an initials circle)",
  "badge-1": "Dahomey's badge (its default, secondary, outline and destructive variants)",
  "badge-2": "Dahomey's badge (its default, secondary, outline and destructive variants)",
  "badge-3": "Dahomey's badge (its default, secondary, outline and destructive variants)",
  "badge-8": "Dahomey's badge (its default, secondary, outline and destructive variants)",
  "badge-01": "Dahomey's badge (its four variants side by side)",
  "badge-4": "badge-1 (the same badge, rounder or resized)",
  "badge-5": "badge-1 (the same badge, rounder or resized)",
  "badge-6": "badge-1 (the same badge, rounder or resized)",
  "button-1": "Dahomey's button (default, disabled, sizes, loading)",
  "button-5": "Dahomey's button (default, disabled, sizes, loading)",
  "button-6": "Dahomey's button (default, disabled, sizes, loading)",
  "button-7": "Dahomey's button (default, disabled, sizes, loading)",
  "button-8": "Dahomey's button (default, disabled, sizes, loading)",
  "button-9": "Dahomey's button (default, disabled, sizes, loading)",
  "button-3": "Dahomey's primary and secondary buttons",
  "button-4": "Dahomey's button with an icon",
  "button-10": "Dahomey's button with an icon",
  "button-01": "Dahomey's button (its variants and sizes side by side)",
  "breadcrumb-01": "hairline-breadcrumb (a plain chevron trail)",
  "breadcrumb-04": "hairline-breadcrumb (a plain chevron trail)",
  "card-8": "Dahomey's card (a title and a description)",
  "card-9": "Dahomey's card (a title and a description)",
  "checkbox-1": "Dahomey's checkbox with a label",
  "checkbox-3": "Dahomey's checkbox with a label",
  "checkbox-2": "Dahomey's checkbox (its indeterminate state)",
  "checkbox-5": "Dahomey's checkbox (a row of checked boxes)",
  "dialog-1": "Dahomey's dialog",
  "pagination-6": "pagination-1 (the same tonal current page)",
  "pagination-10": "pagination-1 (the same tonal current page)",
  "radio-group-1": "Dahomey's radio group (a plain list)",
  "radio-group-2": "Dahomey's radio group (a plain list)",
  "radiogroup-1": "radio-group-1 (Watermelon ships the same component twice)",
  "radiogroup-2": "radio-group-2 (Watermelon ships the same component twice)",
  "radiogroup-3": "radio-group-3 (Watermelon ships the same component twice)",
  "radiogroup-4": "radio-group-4 (Watermelon ships the same component twice)",
  "radiogroup-5": "radio-group-5 (Watermelon ships the same component twice)",
  "radiogroup-6": "radio-group-6 (Watermelon ships the same component twice)",
  "radiogroup-7": "radio-group-7 (Watermelon ships the same component twice)",
  "radiogroup-8": "radio-group-8 (Watermelon ships the same component twice)",
  "radiogroup-9": "radio-group-9 (Watermelon ships the same component twice)",
  "radiogroup-10": "radio-group-10 (Watermelon ships the same component twice)",
  "radiogroup-11": "radio-group-11 (Watermelon ships the same component twice)",
  "radiogroup-12": "radio-group-12 (Watermelon ships the same component twice)",
  "radiogroup-13": "radio-group-13 (Watermelon ships the same component twice)",
  "select-1": "Dahomey's select (a label over a select)",
  "select-2": "Dahomey's select (a label over a select)",
  "select-6": "Dahomey's select (a label over a select)",
  "select-7": "Dahomey's select (a label over a select)",
  "select-10": "Dahomey's select (a label over a select)",
  "select-11": "Dahomey's select (a label over a select)",
  "select-16": "Dahomey's select (a label over a select)",
  "select-17": "Dahomey's select (a label over a select)",
  "select-18": "Dahomey's select (a label over a select)",
  "select-20": "Dahomey's select (a label over a select)",
  "select-21": "Dahomey's select (a label over a select)",
  "select-22": "Dahomey's select (a label over a select)",
  "select-23": "Dahomey's select (a label over a select)",
  "select-24": "Dahomey's select (a label over a select)",
  "select-25": "Dahomey's select (a label over a select)",
  "select-26": "Dahomey's select (a label over a select)",
  "select-27": "Dahomey's select (a label over a select)",
  "select-28": "Dahomey's select (a label over a select)",
  "select-29": "Dahomey's select (a label over a select)",
  "select-30": "Dahomey's select (a label over a select)",
  "select-31": "Dahomey's select (a label over a select)",
  "select-32": "Dahomey's select (a label over a select)",
  "switch-1": "Dahomey's switch with a label",
  "switch-6": "Dahomey's switch with a label",
  "switch-15": "Dahomey's switch with a label",
  "switch-5": "switch-3 (the same row of switches)",
  "tabs-1": "Dahomey's tabs",
  "tabs-2": "Dahomey's tabs",
  "textarea-1": "Dahomey's textarea with a label",
  "textarea-2": "Dahomey's textarea with a label",
  "textarea-5": "Dahomey's textarea with a label",
  "textarea-11": "Dahomey's textarea with a label",
  "textarea-15": "Dahomey's textarea with a label",
  "textarea-20": "textarea-3 (a textarea with helper text)",
  "data-table-5": "data-table-3 (identical)",
  ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`sonner-${i + 1}`, "Dahomey's toast: the same notification calls, and once their inline colours give way to Dahomey's look nothing else sets them apart"])),
};

/** Radix props the variants pass that Base UI spells otherwise (Accordion's type, Select's position). */
const baseUiProps = (code) =>
  code
    .replace(/<Accordion\b[^>]*>/g, (tag) =>
      tag
        .replace(/\s+type=["']multiple["']/, " multiple")
        .replace(/\s+type=["']single["']/, "")
        .replace(/\s+collapsible(?=[\s>/])(?!=)/, "")
        .replace(/\s+collapsible=\{(?:true|false)\}/, "")
        .replace(/defaultValue=(["'])([^"']*)\1/, "defaultValue={[$1$2$1]}"),
    )
    .replace(/\s+position=["'](?:popper|item-aligned)["']/g, "");

/** Dahomey's hand on a variant: radii 6/8/12, no drop shadows, the rosette for a check. */
const dahomeyStyle = (code) =>
  code
    .replace(/\brounded-(?:2xl|3xl|4xl)\b/g, "rounded-xl")
    .replace(/(^|[\s"'`])(?:dark:)?shadow-(?:xs|sm|md|lg|xl|2xl)(?=[\s"'`])/g, "$1")
    .replace(/(^|[\s"'`])(?:dark:)?shadow(?=[\s"'`])/g, "$1");

/**
 * Components that name a shared-layout element (`layoutId="active-pill"`) steal it from one another
 * when several render on one page: each preview gets its own LayoutGroup, which namespaces the ids.
 */
function scopeLayout(code, item) {
  if (!item?.files?.some((f) => /layoutId=/.test(f.content ?? "")) && !/layoutId=/.test(code)) return code;
  let name = code.match(/export\s+default\s+function\s+([A-Z]\w*)/)?.[1];
  if (name) code = code.replace(/export\s+default\s+function\s+/, "function ");
  else {
    name = code.match(/export\s+default\s+([A-Z]\w*)\s*;?/)?.[1];
    if (!name) return code;
    code = code.replace(/export\s+default\s+[A-Z]\w*\s*;?/, "");
  }
  const id = (item.originalName ?? item.name).replace(/-base$/, "");
  return `${code.trimEnd()}\n\nimport { LayoutGroup as ScopedLayoutGroup } from "motion/react";\n\nexport default function ScopedPreview() {\n  return (\n    <ScopedLayoutGroup id="${id}">\n      <${name} />\n    </ScopedLayoutGroup>\n  );\n}\n`;
}

/**
 * A number after « #» in sample copy (« PR #405 », « invoice #2931 ») reads as a hex colour to the
 * theme mapping: it is hidden before the mapping (transformSource, demo) and put back after (transformFile, transformDemo).
 */
const HASH = "__WM_HASH__";
const hideNumbers = (code) => code.replace(/([A-Za-z]{2,} )#(\d{2,6})(?=[\s:—,.!?'"`])/g, `$1${HASH}$2`);
const showNumbers = (code) => code.split(HASH).join("#");

/** Two lint errors in the source, fixed: a missing key in a list, a forwardRef without a display name. */
const LINT_FIXES = {
  "dock-base": (code) => code.replace(/\{dockItems\.map\(\(item\) => \(\n(\s*)<motion\.div\n/, (m, indent) => `${m}${indent}  key={item.id}\n`),
  "extended-toolbar-base": (code) => `${code.trimEnd()}\n\nToggleButton.displayName = "ToggleButton";\n`,
};

/** Section blocks whose name is only a number. */
const TITLES = { "announcement-6": "Cookie consent banner", "feature-3": "Feature with insight panels" };

const isAnimated = (name) => index.items.some((e) => e.name === `${name}-base`) || (name.endsWith("-base") && index.items.some((e) => e.name === name.slice(0, -5)));
const plain = (name) => name.replace(/-base$/, "");

/** Strings a visitor reads (not import paths) that name Watermelon. */
const brandCopy = (code) => code.split("\n").some((line) => !/^\s*(import|export \* from)\b/.test(line) && /\b(Watermelon|Melon)\b/.test(line.replace(/watermelon-ui|components\/watermelon/g, "")));

export default {
  id: "watermelon",
  prefix: "wm",
  name: "Watermelon UI",
  homepage: "https://ui.watermelon.sh",
  registryUrl: "https://ui.watermelon.sh/r/registry.json",
  itemUrl: (name) => `https://ui.watermelon.sh/r/${name}.json`,
  sourceUrls: ["https://ui.watermelon.sh/r/", "https://registry.watermelon.sh/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2025-present Watermelon Contributors",
    url: "https://github.com/WatermelonCorp/watermellon-registry",
    thirdParty: [
      `- Source: https://ui.watermelon.sh (registry https://ui.watermelon.sh/r, repositories https://github.com/WatermelonCorp/watermellon-registry at commit ${REGISTRY_SHA.slice(0, 7)} and https://github.com/WatermelonCorp/watermelon-platform at commit ${PLATFORM_SHA.slice(0, 7)}, for the demos and credits).`,
      "- Licence: MIT, LICENSE files of both repositories (« MIT License  Copyright (c) 2025-present Watermelon Contributors » for the registry, « MIT License  Copyright (c) 2026 Watermelon Platform Contributors » for the platform and its demos).",
      "- Left out: components the docs credit to another component library (SkiperUI, Aceternity UI, Material UI, AlignUI Pro), items built on Animate UI's or Origin UI's code, Watermelon's own brand, logo and pictures (assets.watermelon.sh), stock videos. Components inspired by designers (nitishkmrk, Maxim Kuznetsov) are Watermelon's own code and stay.",
      "- Used in: `registry/dahomey/watermelon/`, installed into `components/dahomey/watermelon/`; demos in `components/imported/demos/watermelon/` (site previews only).",
      "- Changes: Dahomey paths and colour tokens; the variants use Dahomey's own primitives (Base UI), radii 6/8/12, no drop shadows and the rosette for a check; third-party icons swapped for lucide-react equivalents; `framer-motion` imports read `motion/react`, `react-use-measure` and `sonner` are replaced by Dahomey code; the theme-ready `-base` flavour of each animated component is imported under its plain name. The shadcn/ui primitives shipped with some items (alert, native-select, pagination, breadcrumb, skeleton, spinner, empty) keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).",
      "",
      "MIT License. Copyright (c) 2025-present Watermelon Contributors. Copyright (c) 2026 Watermelon Platform Contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "watermelon",
    title: "Watermelon",
    section: "composants",
    icon: "watermelon",
    lead: "composants animés au ressort, variantes de formulaires, de boutons et de fenêtres sur les primitives Dahomey, et sections de page. Chaque élément joue sa propre démo et suit les jetons du thème.",
  },
  // Animated components, widgets and sections fill a frame; a variant lays out at its natural width
  // (or the width of a form column), centred, never stretched, and is only scaled down when it is wider.
  preview: {
    size: "md",
    interactive: true,
    categorySize: { sections: "lg", applications: "lg", menus: "lg" },
    categoryFrame: { animes: [720, 480], widgets: [720, 480], menus: [680, 520], sections: [1280, 800], applications: [1280, 800] },
    categoryWidth: { alertes: 440, accordeons: 400, cartes: 380, tableaux: 640, textes: 320, selects: 300, onglets: 440, radios: 360, cases: 340, interrupteurs: 340, calendriers: 300 },
  },
  categories: {
    animes: "Composants animés",
    widgets: "Widgets",
    accordeons: "Accordéons",
    alertes: "Alertes",
    avatars: "Avatars",
    badges: "Badges",
    fils: "Fils d'Ariane",
    boutons: "Boutons",
    groupes: "Groupes de boutons",
    calendriers: "Calendriers et dates",
    cartes: "Cartes",
    cases: "Cases à cocher",
    recherche: "Listes de recherche",
    tableaux: "Tableaux",
    dialogues: "Dialogues et panneaux",
    menus: "Menus et popovers",
    saisie: "Saisie",
    pagination: "Pagination",
    radios: "Boutons radio",
    selects: "Listes déroulantes",
    notifications: "Notifications",
    interrupteurs: "Interrupteurs",
    onglets: "Onglets",
    textes: "Zones de texte",
    infobulles: "Infobulles",
    sections: "Sections",
    applications: "Applications",
  },
  equivalents: Object.fromEntries(EQUIVALENTS.map((n) => [n, n])),
  // The variants import Watermelon's Base UI primitives by their own alias.
  externals: {
    ...Object.fromEntries(EQUIVALENTS.map((n) => [`@/components/base-ui/${n}`, `@/components/dahomey/${n}`])),
    // sonner's toast() and <Toaster />: Dahomey's toast has the same calls.
    sonner: "@/components/dahomey/toast",
  },
  slug: plain,
  rel,
  // « Fund Widget (base) » → « Fund Widget »; a bare name (widget-3) reads as its component (« Progress tracker widget »).
  title(item) {
    if (TITLES[item.name]) return TITLES[item.name];
    const t = (item.title ?? item.name).replace(/\s*\(base\)$/, "").replace(/^(Button|Data|Date|Radio|Dropdown)(Group|Table|Picker|group|Menu)\b/, (m, a, b) => `${a} ${b.toLowerCase()}`).replace(/^Dropdown Menu/, "Dropdown menu").replace(/^Radiogroup/, "Radio group");
    if (t !== (item.originalName ?? item.name) && !/^[a-z0-9-]+$/.test(t)) return t;
    const main = item.files.find((f) => /\.(tsx|jsx)$/.test(f.path) && !/\/demo\.tsx$/.test(f.path))?.content ?? "";
    const exported = main.match(/export\s+default\s+function\s+([A-Z]\w*)/)?.[1] ?? main.match(/export\s+(?:const|function)\s+([A-Z]\w*)/)?.[1];
    const words = (exported && !/^[A-Z][a-z]+\d+$/.test(exported) ? exported : t).replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/[-_]+/g, " ").toLowerCase().trim();
    return words[0].toUpperCase() + words.slice(1);
  },
  // « Theme-ready base variant of An expandable card.. » → « An expandable card. »
  describe: (d) => {
    const out = d.replace(/^Theme-ready base variant of\s*/, "").replace(/\.{2,}$/, ".").trim();
    return out ? out[0].toUpperCase() + out.slice(1) : out;
  },
  category(item) {
    const name = item.originalName ?? item.name;
    if (item.type === "registry:block" || item.type === "registry:page") return /^(bento|hero)/.test(name) ? "sections" : "applications";
    if (isAnimated(plain(name))) return "animes";
    const dir = sync[name]?.platformDir;
    if (dir) {
      const cat = dir.split("/")[4];
      return SECTIONS.includes(cat) && cat !== "widget" ? "sections" : "widgets";
    }
    const fam = family(name);
    for (const [id, list] of Object.entries(CATEGORY_OF_FAMILY)) if (list.includes(fam)) return id;
    if (SECTIONS.includes(fam)) return "sections";
    return "widgets";
  },
  onIndex(i) {
    index = i;
    // A registry dependency named `button` means shadcn's button, not Watermelon's copy of it: those
    // copies get another name, so the importer does not read them as the item's own parts.
    const used = new Set(i.items.flatMap((e) => e.registryDependencies ?? []));
    for (const e of i.items) {
      if (used.has(e.name) && (e.type === "registry:ui" || e.type === "registry:lib" || i.items.some((o) => o.name === `${e.name}-base`))) {
        e.originalName = e.name;
        e.name = `shadcn-${e.name}`;
      }
    }
  },
  skip(entry) {
    const name = entry.originalName ?? entry.name;
    if (index.items.some((e) => (e.originalName ?? e.name) === `${name}-base`)) return "the theme-ready -base variant is imported instead";
    if (entry.originalName) return entry.originalName === "utils" ? "the cn() helper every shadcn project has" : `Watermelon's copy of the shadcn primitive « ${name} »: the items that use it get Dahomey's own`;
    const credit = CREDITED[plain(name)];
    if (credit) return `credited to another library: ${credit}`;
    if (ANIMATE_UI_NAMES.includes(name)) return "Animate UI's component or hook (animate-ui.com): credited to another library";
    if (entry.type === "registry:ui" && !sync[name] && /^(accordion|alert|alert-dialog|avatar|badge|breadcrumb|button|card|checkbox|collapsible|dialog|drawer|dropdown-menu|hover-card|input|label|popover|progress|radio-group|select|separator|sheet|sidebar|skeleton|switch|table|tabs|textarea|toggle|toggle-group|tooltip|spinner|tooltip-radix|calendar)$/.test(name))
      return "a base primitive (shadcn style): Dahomey ships its own";
    if (DUPLICATES[name]) return `duplicates ${DUPLICATES[name]}`;
    const missing = needsMissing(entry.dependencies);
    if (missing) return `needs ${missing}, which the site does not carry`;
    return null;
  },
  prepare(item) {
    const curated = VARIANTS.keep[item.originalName ?? item.name];
    if (curated) [item.title, item.description] = curated;
    const code = item.files.map((f) => f.content ?? "").join("\n");
    const brands = brandIcons(code);
    if (brands.length) return `shows brand logo icons (${[...new Set(brands)].join(", ")}): trademarks`;
    const unmapped = [...code.matchAll(ICON_IMPORT)].flatMap((m) => m[2].split(",").map((p) => p.trim().split(/\s+as\s+/)[0]).filter((n) => n && !ICON_MAP[`${m[3]}:${n}`]));
    if (unmapped.length) return `icons without a faithful lucide equivalent (${unmapped.join(", ")})`;
    if (item.dependencies?.some((d) => ICON_PACKAGES.includes(d))) item.dependencies = [...new Set([...item.dependencies.filter((d) => !ICON_PACKAGES.includes(d)), "lucide-react"])];
    if (item.dependencies?.includes("react-use-measure")) item.dependencies = item.dependencies.filter((d) => d !== "react-use-measure");
    if (item.dependencies?.includes("sonner")) {
      item.dependencies = item.dependencies.filter((d) => d !== "sonner");
      item.registryDependencies = [...new Set([...(item.registryDependencies ?? []).filter((d) => d !== "sonner"), "toast"])];
    }
    // Primitives shipped with the item replace the shadcn ones it named.
    const shipped = PRIMITIVES.filter((n) => new RegExp(`@/components/(?:base-ui|ui)/${n}["']`).test(code));
    if (shipped.length) {
      item.registryDependencies = (item.registryDependencies ?? []).filter((d) => !shipped.includes(d));
      if (shipped.some((n) => ["pagination", "alert-dialog"].includes(n)) && !item.registryDependencies.includes("button")) item.registryDependencies.push("button");
    }
    if (ANIMATE_UI.test(code)) return "built on Animate UI's primitives and hooks (animate-ui.com): credited to another library";
    const video = item.files.map((f) => stockVideo(f.content ?? "")).find(Boolean);
    if (video) return `plays a video (${video.replace(/^https?:\/\/([^/]+).*/, "$1")}), with no free stand-in`;
    if (/assets\.watermelon\.sh|@\/assets\/|\/static-assets\//.test(code)) return "uses Watermelon's own pictures or logo (assets.watermelon.sh)";
    if (brandCopy(code)) return "sample copy carries the Watermelon brand";
    if (REAL_PEOPLE.test(code)) return "sample copy uses real people (well-known developers' names and GitHub avatars)";
    if (BRAND_LOGOS.test(code)) return "shows brand logos (Google, GitHub, Facebook…) as sign-in buttons: trademarks";
    if (/\b(Slack|Stripe|Notion|Shopify)\b[\s\S]*\b(Figma|Zoom|Vercel|LinkedIn)\b/.test(code)) return "a grid of brand names (Slack, Stripe, Notion, Figma…): trademarks";
    // framer-motion is motion's former name: the same API under motion/react.
    if (item.dependencies?.includes("framer-motion")) item.dependencies = [...new Set(item.dependencies.map((d) => (d === "framer-motion" ? "motion" : d)))];
    item.dependencies = item.dependencies?.filter((d) => d !== "react");
    // Last: a variant that passed every other check but was not kept on the contact sheets.
    const variantName = item.originalName ?? item.name;
    // (A variant whose demo does not compile is left to the importer, which says so.)
    if (isVariant(item) && !curated && (VARIANTS.drop[variantName] || !DEMO_FAILS.includes(variantName))) return `not distinct: ${VARIANTS.drop[variantName] ?? "a near-twin of a kept variant"}`;
    return null;
  },
  transformFile: (code) => showNumbers(code),
  transformSource: (code, { item } = {}) => {
    let out = hideNumbers(neutral(pictures(LINT_FIXES[item?.name]?.(code) ?? code)))
      .replace(/(["'])framer-motion\1/g, '"motion/react"')
      .replace(/@\/components\/watermelon-ui\//g, "@/components/ui/")
      .replace(/(["'])react-use-measure\1/g, '"@/kit/use-measure"')
      .replace(new RegExp(`@/components/(?:base-ui|ui)/(${PRIMITIVES.join("|")})(["'])`, "g"), "@/primitives/$1$2");
    out = rosettes(swapIcons(out)).code;
    if (item && isVariant(item)) out = dahomeyStyle(baseUiProps(out));
    return out;
  },
  // The rosette kit and the primitives travel with the items that use them.
  extraFiles: [
    { rel: "kit/use-measure.ts", title: "useMeasure (Dahomey, on ResizeObserver)", content: USE_MEASURE_KIT, addTo: (item) => item.files.some((f) => /["']react-use-measure["']/.test(f.content ?? "")) },
    { rel: "kit/preview-open.tsx", title: "PreviewOpen (Dahomey)", content: PREVIEW_OPEN_KIT, addTo: (item) => item.files.some((f) => OPENABLE.some((n) => usesPrimitive(f.content ?? "", n))) },
    { rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(swapIcons(f.content ?? "")).used || usesPrimitive(f.content ?? "", "dropdown-menu")) },
    ...PRIMITIVES.map((n) => ({
      rel: `primitives/${n}.tsx`,
      title: COMPAT[n] ? `${n} (Dahomey, on Base UI, with the shadcn/ui API)` : `${n} (shadcn/ui, MIT, Copyright (c) 2023 shadcn)`,
      content: primitiveCode[n],
      addTo: (item) => item.files.some((f) => new RegExp(`@/components/(?:base-ui|ui)/${n}["']`).test(f.content ?? "")),
    })),
  ],
  // The preview: an animated component plays the platform's own demo; anything else renders as it ships.
  async demo(item) {
    const found = await this.demoRaw(item);
    if (!found) return found;
    return typeof found === "string" ? hideNumbers(found) : { ...found, code: hideNumbers(found.code) };
  },
  async demoRaw(item) {
    const name = item.originalName ?? item.name;
    const main = item.files.find((f) => /\.(tsx|jsx)$/.test(f.path) && !/\/demo\.tsx$/.test(f.path));
    if (isAnimated(plain(name))) {
      const flavour = name.endsWith("-base") ? "base" : "original";
      const code = await fetchText(`${PLATFORM}/src/data/contents/animated-components/${plain(name)}/demo-${flavour}.tsx`, cache).catch(() => null);
      if (!code) return null;
      if (brandCopy(code) || REAL_PEOPLE.test(code)) throw new Error("the platform demo carries the Watermelon brand or real people");
      return code.replace(new RegExp(`from (["'])\\./${flavour}\\1`, "g"), `from "@/${main.path.replace(/\.tsx$/, "")}"`);
    }
    const demoFile = item.files.find((f) => /\/demo\.tsx$/.test(f.path));
    if (demoFile) return { code: demoFile.content, origin: demoFile.target ?? demoFile.path };
    if (!main) return null;
    const spec = `@/${main.path.replace(/^src\//, "").replace(/\.tsx$/, "").replace(/^components\/watermelon-ui\//, "components/ui/")}`;
    // A menu or popover shows open, inside a frame of its own that the open panel fits in.
    const open = ["dropdown-menu", "popover"].includes(family(name)) && OPENABLE.some((n) => usesPrimitive(main.content, n));
    const wrap = (el) => (open ? `<PreviewStage>${el}</PreviewStage>` : el);
    const head = open
      ? `import { useState, type ReactNode } from "react";\nimport { PreviewOpen } from "@/kit/preview-open";\n\nfunction PreviewStage({ children }: { children: ReactNode }) {\n  const [frame, setFrame] = useState<HTMLDivElement | null>(null);\n  return (\n    <div ref={setFrame} className="relative isolate flex h-[520px] w-[680px] items-start justify-center pt-8">\n      {frame ? <PreviewOpen.Provider value={frame}>{children}</PreviewOpen.Provider> : null}\n    </div>\n  );\n}\n`
      : "";
    if (/export\s+default\b/.test(main.content)) return `${head}import Shown from "${spec}";\n\nexport default function Demo() {\n  return ${wrap("<Shown />")};\n}\n`;
    const named = main.content.match(/export\s+(?:const|function)\s+([A-Z]\w*)/)?.[1];
    return named ? `${head}import { ${named} } from "${spec}";\n\nexport default function Demo() {\n  return ${wrap(`<${named} />`)};\n}\n` : null;
  },
  // Platform demos: Dahomey renders for their stock pictures, neutral copy.
  transformDemo: (code, { item } = {}) => showNumbers(scopeLayout(rosettes(swapIcons(neutral(pictures(code)))).code.replace(/@\/kit\/rosette/g, "@/registry/dahomey/watermelon/kit/rosette"), item)),
  demoOnly: true,
  excludePatterns: [
    [/^(dialog|sheet|alert-dialog)-\d+$/, "a modal window: at rest its preview is a lone trigger button, and Dahomey's dialog already covers the pattern"],
    [/^tooltip-\d+$/, "a tooltip shows on hover only: at rest its preview is a lone label"],
  ],
  reportNotes: [
    "Families: the shadcn-style variants (accordion-1 … tooltip-15, and watermelon-ui's own avatar-01, badge-01, radiogroup-1…), the animated components, the watermelon-ui widgets and sections, and the dashboards/templates. Previews: the platform's own demo for each animated component (watermelon-platform, pinned commit); variants, widgets and sections render as they ship.",
    "Animated components come in two flavours. The theme-ready `-base` one (theme tokens instead of hard-coded hex) is imported, under the plain name; its twin is listed as excluded.",
    "Variants: each one was compared, at its natural size, with the others of its sub-category and with what Dahomey already ships (its primitives, and the imported Hairline, Helpmarq, Glint, UI Layouts… items). Same look and behaviour is skipped, and the report says what it duplicates; a near-twin of another kept variant, or « a button with an icon », is not distinct and goes too. The kept ones are listed in sources/watermelon.variants.json with a French title and description of what sets them apart, one sub-category per primitive (Accordéons, Alertes, Badges, Boutons…).",
    "Previews: a variant lays out at its natural width (or the width of a form column for alerts, tables, text areas, selects), centred, never stretched, and is only scaled down when it is wider than its card. Popovers and menus show open at rest, inside a frame of their own (680 × 520): the preview hands its frame to the primitive through a small context (`kit/preview-open.tsx`, off in an app), the panel is portalled into that frame under its trigger, so it never leaves its card. Modal windows (dialogs, sheets, alert dialogs) and hover-only tooltips have nothing to show at rest and are left out.",
    "Variants are rebuilt on Dahomey: Dahomey's own primitives (button, badge, card, input, textarea, label, kbd, accordion, avatar, checkbox, radio-group, switch, table, tabs, tooltip, select, dialog, toast) installed by absolute URL; Dahomey's hand on top (radii 6/8/12, no drop shadows, the rosette in place of every check icon, from the shared `kit/rosette.tsx`); Radix props Base UI spells otherwise (Accordion's `type`, Select's `position`) rewritten.",
    "Primitives Dahomey does not ship travel with the items that use them: alert, native-select, pagination, breadcrumb, skeleton, spinner and empty from the platform (shadcn/ui, MIT, the Radix Slot replaced, pagination on Dahomey's button), and popover, collapsible, dropdown-menu, hover-card, scroll-area, separator, progress, sheet and alert-dialog rewritten on Base UI with the Radix-style API the variants call (`asChild`, `onOpenChange`, `onCheckedChange`), in Dahomey's tokens. They live in `primitives/`.",
    "Icons: no icon package is added. Every react-icons, Hugeicons, Tabler and @aliimam/icons icon is swapped for a lucide-react one with the same meaning (sources/watermelon.icons.json, 738 icons reviewed by hand); react-icons drew at the text size, so swapped icons keep `size=\"1em\"` unless sized otherwise. Items that show a brand logo icon (react-icons/si, Font Awesome brands, Hugeicons' ChatGPT/Claude/Gemini, Tabler brand icons) are left out.",
    "Other packages are rewritten rather than added: `framer-motion` reads `motion/react`, `react-use-measure` becomes a 30-line ResizeObserver hook (`kit/use-measure.ts`), `sonner` maps onto Dahomey's toast. Packages with no such stand-in (react-day-picker, react-hook-form, input-otp, next-themes, @number-flow/react, @dnd-kit, Radix packages, cmdk-based command palettes…) keep their items out.",
    "Credits were read in the platform's docs (`inspiredByName`, `inspiredBy`, pinned commit). Components credited to another component library (SkiperUI, Aceternity UI, Material UI, AlignUI Pro) are left out, as are watermelon-ui items built on Animate UI's primitives and hooks, and a calendar taken from Origin UI. Components inspired by designers stay: nitishkmrk (khagwal.com/interactions) and Maxim Kuznetsov (Dribbble) are visual references, the code is Watermelon's.",
    "Watermelon's own brand (« Watermelon », « Melon » in sample copy), logo and pictures (assets.watermelon.sh) are left out with the items that carry them, as for the earlier imports. So are items whose sample content uses real people (well-known developers, the author's name and photo), sign-in buttons with brand logos, grids of brand names and real products.",
    "Sample copy is never colour-mapped: a number after « # » in a sentence (« PR #405 », « deployment #842 ») is shielded from the hex-colour mapping.",
    "Stock photos (Unsplash, pravatar, Pinterest, DiceBear's API) are replaced by Dahomey's own renders (`public/demo-media/render-*.webp`), as for UI Layouts. A few brand names in sample copy are made neutral (model names, « Google Meet », « Google Pay », « Apple Pay », « Stripe », « Figma », a film character).",
    "Reviewed on contact sheets (dark and light, 1280 and 390 px) and by opening the popovers, menus, dialogs, sheets and collapsibles. Excluded on sight: gradients, glows and glass, panels that ignore the dark theme, previews that overflow, overlap or rest empty (see the exclude list).",
    "Dashboards, templates and the real-estate page are left out: they need Radix packages, react-router-dom, next-themes, @dnd-kit or fonts the site does not carry, or shadcn's sidebar; none passed the type check.",
  ],
  exclude: {
    "budget-card-base": "the preview crops the card (its top falls outside the frame)",
    "changeable-pricing-section-base": "too tall for a preview: the plans are cut at both ends",
    "emoji-spree-choice-chips-base": "the chips run off both sides of the frame",
    "schedule-date-base": "the date-range panel overflows its frame",
    "revealing-cards-base": "stacked cards read as a clipped, overlapping mess at rest",
    "expandable-profile-card-base": "a decorative gradient fills the card",
    "status-picker-base": "an almost empty pane at rest (one tiny label)",
    "create-community-base": "a bare pill at rest, with nothing to show",
    "split-to-edit-base": "a lone line of monospaced text at rest",
    "bento-7": "teal gradient illustration cards",
    "bento-8": "soft neumorphic gradients over a light panel that ignores the dark theme",
    "bento-11": "a light panel that ignores the dark theme, mixed violet and orange accents, cluttered",
    "error-3": "a light panel that ignores the dark theme, gimmicky copy",
    "newsletter-2": "a full orange gradient panel",
    device: "an empty white laptop frame",
    "collection-grid-disclosure-base": "its rows overlap at rest",
    "edit-badge-base": "a blank pill at rest",
    "floating-disclosure-base": "a lone plus sign at rest",
    "knob-slider-base": "its digits overlap",
    "scroll-island-base": "its floating bar escapes the preview frame",
    "quick-feedback-base": "two empty pills at rest",
    "split-button-base": "a faint lone label at rest",
    "carousel-slider-base": "its picture does not load (a broken image in an empty card)",
    "view-on-map-base": "a picture covers its label",
    "time-undo-action-base": "its button is clipped at rest",
    "accordion-16": "a light panel that ignores the dark theme",
    "accordion-05": "giant overlapping text",
    "badge-10": "its label is a brand name (GitHub)",
    "badge-20": "a gradient outline",
    "badge-21": "a gradient fill",
    "button-31": "a gradient fill",
    "button-35": "a gradient fill",
    "button-05": "liquid glass (glassmorphism)",
    "button-06": "a soft glow",
    "button-07": "rotating gradient fills",
    "button-08": "a rotating gradient border",
    "button-group-10": "a white pill that ignores the dark theme",
    "card-7": "a gradient panel",
    "tabs-26": "sample copy is a real product's specifications (Apple)",
    "table-3": "sample rows are real products (Apple, Sony, Dell, Samsung)",
    "data-table-7": "sample rows are real products (Apple, Xiaomi, BenQ)",
    "table-11": "sample copy is a real product and the author's name",
    "announcement-4": "a gradient bar",
    "announcement-5": "a gradient bar",
    "bento-12": "a light panel that ignores the dark theme",
    "bento-15": "brand logos (Meta, Amazon, Behance)",
    "newsletter-3": "a radial glow behind the grid",
    "footer-8": "renders empty in a preview",
    "footer-9": "renders empty in a preview",
    "stats-2": "a gradient headline",
    "team-3": "three of four team photos are missing",
    "browser": "an empty black frame",
    "pagination-animated": "a glowing ring",
  },
};

import { CATEGORIES, type Category, type ItemMeta } from "@/lib/registry/types";
import type { IconName } from "@/components/site/icons";
import { DIAGRAM_META } from "@/lib/diagrams/meta";
import { CAL_ITEMS } from "@/lib/calendar/items";
import { SIGN_ITEMS } from "@/lib/sign/meta";
import { MAP_ITEMS } from "@/lib/maps/meta";
import { CHART_ITEMS } from "@/lib/charts/items";
import { SECTION_ITEMS } from "@/lib/sections/items";
import { IA_ITEMS } from "@/lib/ia/items";
import { DATA_ITEMS } from "@/lib/data/items";
import { APP_ITEMS } from "@/lib/app/items";
import { ANIMATED_ICON_ITEMS } from "@/lib/animated-icons/items";
import { WORK_ITEMS } from "@/lib/work/items";
import { EDITOR_ITEMS } from "@/lib/editor/items";
import { COMPLIANCE_LMS_ITEMS } from "@/lib/compliance-lms/items";
import { REFINED_ITEMS } from "@/lib/refined/items";
import { LUMIERE_ITEMS } from "@/lib/lumieres/items";
import { DIAGRAM_FAMILY_LABELS } from "@/registry/dahomey/ui/diagrams/geometry";
import { MOTION_FAMILY_LABELS, MOTION_ITEMS } from "@/lib/motion/meta";
import { importedCrumbs } from "@/lib/imported/nav";

export const CATEGORY_LABELS: Record<Category, string> = {
  formulaires: "Formulaires",
  affichage: "Affichage",
  blocs: "Blocs",
  effets: "Effets",
  ressources: "Ressources",
};

export const CATEGORY_ICONS: Record<Category, IconName> = {
  formulaires: "btn",
  affichage: "card",
  blocs: "layout",
  effets: "wave",
  ressources: "icons",
};

const ORB_STATES_FR: Record<string, string> = {
  sleeping: "en veille",
  listening: "à l'écoute",
  thinking: "en réflexion",
  consulting: "en consultation",
  acting: "en action",
  confirming: "en confirmation",
  speaking: "en train de parler",
};

/**
 * French display names, where they differ from the registry title (which stays in English
 * for the CLI and AI agents). The one source for the sidebar, search, breadcrumbs and pages.
 */
const DISPLAY_TITLES: Record<string, string> = {
  "avatar-du": "Avatar Dù",
  "bot-avatar": "Bot 2D (léger)",
  "bot-3d": "Bot 3D",
  "fa-loader": "Fa Loader",
  "fa-sign": "Signe du Fa",
  orb: "Orbe Ifa",
  silver: "Liseré d'argent",
  ...Object.fromEntries(Object.entries(ORB_STATES_FR).map(([state, fr]) => [`orb-${state}`, `Orbe Ifa, ${fr}`])),
};

/** One icon per sidebar entry: no two entries share one (see nav.test.ts). */
const ITEM_ICONS: Record<string, IconName> = {
  button: "btn",
  input: "input",
  textarea: "textarea",
  switch: "toggle",
  toggle: "toggle",
  checkbox: "checkbox",
  radio: "radio",
  "radio-group": "radio",
  select: "chev",
  combobox: "chev",
  label: "text",
  card: "card",
  table: "table",
  dialog: "dialog",
  drawer: "dialog",
  sheet: "dialog",
  avatar: "avatar",
  "avatar-du": "faAvatar",
  badge: "tag",
  kbd: "kbd",
  tabs: "tabs",
  accordion: "accordion",
  tooltip: "tooltip",
  toast: "toast",
  "fa-loader": "loader",
  "fa-sign": "fa",
  icon: "shapes",
  orb: "orb",
  silver: "edge",
  "bot-avatar": "botAvatar",
  "bot-3d": "bot3d",
  flag: "flagCircle",
};

export type DocLink = {
  title: string;
  href: string;
  icon: IconName;
  badge?: "new" | "pro";
};

export type NavRow = {
  name: string;
  title: string;
  href: string;
  /** Every page this row stands for: the item and its folded variants. */
  hrefs: string[];
  icon: IconName;
  /** Number of registry items in the row (1 + folded variants). */
  count: number;
  isNew: boolean;
  pro: boolean;
};

export type NavGroup = {
  category: Category;
  label: string;
  icon: IconName;
  /** Number of registry items in the category. */
  count: number;
  rows: NavRow[];
};

export const itemHref = (name: string) => `/docs/components/${name}`;

export function displayTitle(item: Pick<ItemMeta, "name" | "title">): string {
  return DISPLAY_TITLES[item.name] ?? item.title;
}

export function itemIcon(item: Pick<ItemMeta, "name" | "category">): IconName {
  return ITEM_ICONS[item.name] ?? CATEGORY_ICONS[item.category];
}

/**
 * For items of one category: the name of the parent an item folds into, or null.
 * `orb-sleeping` folds into `orb` when `orb` is in the list before it (so `avatar-du`, listed
 * ahead of `avatar`, stays a component of its own).
 */
export function variantParent(items: Pick<ItemMeta, "name">[]): (name: string) => string | null {
  const position = new Map(items.map((i, index) => [i.name, index]));
  return (name) => {
    const own = position.get(name) ?? Infinity;
    for (let cut = name.lastIndexOf("-"); cut > 0; cut = name.lastIndexOf("-", cut - 1)) {
      const candidate = name.slice(0, cut);
      if ((position.get(candidate) ?? Infinity) < own) return candidate;
    }
    return null;
  };
}

/**
 * Items with their folded variants (orb-sleeping… under orb), in registry order, for lists
 * that show one entry per component: the sidebar, the docs search, the home ⌘K palette.
 */
export function foldVariants<T extends Pick<ItemMeta, "name" | "category">>(items: T[]): { item: T; variants: T[] }[] {
  const rows: { item: T; variants: T[] }[] = [];
  for (const category of CATEGORIES) {
    const inCategory = items.filter((i) => i.category === category);
    const parentOf = variantParent(inCategory);
    for (const item of inCategory) {
      const parent = parentOf(item.name);
      const row = parent ? rows.find((r) => r.item.name === parent) : undefined;
      if (row) row.variants.push(item);
      else rows.push({ item, variants: [] });
    }
  }
  return rows;
}

/**
 * Sidebar groups, one per non-empty category, in category order. Items named
 * `<parent>-<variant>` (orb-sleeping, orb-listening…) fold into their parent's
 * row when the parent exists in the same category.
 */
export function buildNav(items: ItemMeta[]): NavGroup[] {
  const groups: NavGroup[] = [];
  for (const category of CATEGORIES) {
    const inCategory = items.filter((i) => i.category === category);
    if (inCategory.length === 0) continue;
    const parentOf = variantParent(inCategory);

    const rows = new Map<string, NavRow>();
    for (const item of inCategory) {
      const parent = parentOf(item.name);
      const row = parent ? rows.get(parent) : undefined;
      if (row) {
        row.count += 1;
        row.hrefs.push(itemHref(item.name));
        row.isNew ||= item.isNew;
        row.pro ||= item.pro;
        continue;
      }
      rows.set(item.name, {
        name: item.name,
        title: displayTitle(item),
        href: itemHref(item.name),
        hrefs: [itemHref(item.name)],
        icon: itemIcon(item),
        count: 1,
        isNew: item.isNew,
        pro: item.pro,
      });
    }
    groups.push({
      category,
      label: CATEGORY_LABELS[category],
      icon: CATEGORY_ICONS[category],
      count: inCategory.length,
      rows: [...rows.values()],
    });
  }
  return groups;
}

const trimSlash = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

/** Catalogue pages outside /docs: their sidebar group, then their own name. */
const CATALOGUE_CRUMBS: Record<string, string[]> = {
  "/icons": ["Icônes et logos", "Icônes"],
  "/signes-du-fa": ["Icônes et logos", "Signes du Fa"],
  "/isometriques": ["Illustrations", "Isométriques"],
  "/bots": ["Avatars", "Bots 2D et 3D"],
  "/diagrammes": ["Illustrations", "Diagrammes"],
  "/3d": ["Illustrations", "Objets 3D"],
  "/animations": ["Par source", "Animations et transitions"],
  "/agenda": ["Par source", "Agenda"],
  "/signature": ["Par source", "Signature et émargement"],
  "/blocs": ["Par source", "Blocs Dahomey"],
  "/cartes": ["Cartes géographiques", "Monde, continents et pays"],
  "/graphiques": ["Par source", "Graphiques Dahomey"],
  "/sections": ["Par source", "Sections marketing"],
  "/ia": ["Par source", "Assistant IA"],
  "/donnees": ["Par source", "Données et clavier"],
  "/coque": ["Par source", "Coque et réglages"],
  "/icones-animees": ["Par source", "Icônes animées"],
  "/gestion": ["Par source", "Kanban et finance"],
  "/editeur": ["Par source", "Éditeur et diapositives"],
  "/conformite-formation": ["Par source", "Conformité et formation"],
  "/vitrine": ["Par source", "Vitrine et navigation"],
  "/lumieres": ["Par source", "Lumières"],
  "/sons": ["Son", "Sons"],
  "/mascottes": ["Avatars", "Mascottes"],
  "/outils/formes": ["Outils", "Studio de formes"],
  "/outils/lumiere": ["Outils", "Studio de lumière"],
  "/outils/degrades": ["Outils", "Studio de dégradés"],
  "/illustrations": ["Illustrations", "Illustrations libres"],
};

/** Catalogues with one page per item at <base>/<slug> (lib/item-pages). */
const ITEM_PAGE_BASES = ["/blocs", "/illustrations", "/mascottes", "/3d", "/isometriques", "/sons", "/signes-du-fa", "/bots"];

/** Breadcrumb labels for a pathname of the docs. */
export function crumbsFor(pathname: string, docs: DocLink[], items: ItemMeta[]): string[] {
  const path = trimSlash(pathname);
  if (CATALOGUE_CRUMBS[path]) return CATALOGUE_CRUMBS[path];
  // An item page of these catalogues names its own crumbs once mounted (lib/site/page-crumbs); until then, its catalogue's.
  const parent = path.slice(0, path.lastIndexOf("/"));
  if (ITEM_PAGE_BASES.includes(parent)) return CATALOGUE_CRUMBS[parent];
  const imported = importedCrumbs(path);
  if (imported) return imported;
  const diagram = DIAGRAM_META.find((d) => `/diagrammes/${d.slug}` === path);
  if (diagram) return ["Diagrammes", DIAGRAM_FAMILY_LABELS[diagram.family], diagram.title];
  const motion = MOTION_ITEMS.find((m) => `/animations/${m.slug}` === path);
  if (motion) return ["Animations et transitions", motion.family ? MOTION_FAMILY_LABELS[motion.family] : "Fondations", motion.title];
  const calItem = CAL_ITEMS.find((i) => `/agenda/${i.slug}` === path);
  if (calItem) return ["Par source", "Agenda", calItem.title];
  const signItem = SIGN_ITEMS.find((i) => `/signature/${i.slug}` === path);
  if (signItem) return ["Par source", "Signature", signItem.title];
  const mapItem = MAP_ITEMS.find((i) => `/cartes/${i.slug}` === path);
  if (mapItem) return ["Cartes géographiques", "Composants de carte", mapItem.title];
  const chartItem = CHART_ITEMS.find((i) => `/graphiques/${i.slug}` === path);
  if (chartItem) return ["Par source", "Graphiques Dahomey", chartItem.title];
  const sectionItem = SECTION_ITEMS.find((i) => `/sections/${i.slug}` === path);
  if (sectionItem) return ["Par source", "Sections marketing", sectionItem.title];
  const iaItem = IA_ITEMS.find((i) => `/ia/${i.slug}` === path);
  if (iaItem) return ["Par source", "Assistant IA", iaItem.title];
  const dataItem = DATA_ITEMS.find((i) => `/donnees/${i.slug}` === path);
  if (dataItem) return ["Par source", "Données et clavier", dataItem.title];
  const appItem = APP_ITEMS.find((i) => `/coque/${i.slug}` === path);
  if (appItem) return ["Par source", "Coque et réglages", appItem.title];
  const iconItem = ANIMATED_ICON_ITEMS.find((i) => `/icones-animees/${i.slug}` === path);
  if (iconItem) return ["Par source", "Icônes animées", iconItem.title];
  const workItem = WORK_ITEMS.find((i) => `/gestion/${i.slug}` === path);
  if (workItem) return ["Par source", "Kanban et finance", workItem.title];
  const editorItem = EDITOR_ITEMS.find((i) => `/editeur/${i.slug}` === path);
  if (editorItem) return ["Par source", "Éditeur et diapositives", editorItem.title];
  const clItem = COMPLIANCE_LMS_ITEMS.find((i) => `/conformite-formation/${i.slug}` === path);
  if (clItem) return ["Par source", "Conformité et formation", clItem.title];
  const refinedItem = REFINED_ITEMS.find((i) => `/vitrine/${i.slug}` === path);
  if (refinedItem) return ["Par source", "Vitrine et navigation", refinedItem.title];
  const lumiereItem = LUMIERE_ITEMS.find((i) => `/lumieres/${i.slug}` === path);
  if (lumiereItem) return ["Par source", "Lumières", lumiereItem.title];
  if (path === "/logos") return ["Icônes et logos", "Logos"];
  if (path === "/drapeaux") return ["Icônes et logos", "Drapeaux"];
  const doc = docs.find((d) => trimSlash(d.href) === path);
  if (doc) return ["Documentation", "Démarrer", doc.title];
  const item = items.find((i) => itemHref(i.name) === path);
  if (item) return ["Composants", CATEGORY_LABELS[item.category], displayTitle(item)];
  return ["Documentation"];
}

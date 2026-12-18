import { readFileSync } from "node:fs";
import path from "node:path";
import { BOT_CURATED_COUNT } from "@/lib/bots/count";
import { DIAGRAM_COUNT } from "@/lib/diagrams/count";
import { SIGN_COUNT } from "@/lib/fa";
import { readFlagSummary } from "@/lib/flags/server";
import { readIconSummary } from "@/lib/icons/server";
import { ILLU_STYLES } from "@/lib/illustrations/styles";
import { readIlluIndex } from "@/lib/illustrations/server";
import { IMPORTED_SOURCES, importedMeta } from "@/lib/imported/source";
import type { ImportedItem, ImportedMeta } from "@/lib/imported/types";
import { FIGURES } from "@/lib/isometric/catalogue";
import { ISO_THEMES } from "@/lib/isometric/themes";
import { readLogoSummary } from "@/lib/logos/server";
import { MAP_COUNT } from "@/lib/maps/count";
import { MASCOT_NAV_COUNT } from "@/lib/mascots/count";
import { MODEL_3D_COUNT } from "@/lib/model-3d/count";
import { readSoundSummary } from "@/lib/sounds/server";
import { SHAPE_NAMES } from "@/registry/dahomey/ui/shape-art/shapes";
import { LIGHT_RAILS_PRESETS } from "@/registry/dahomey/ui/lumieres/light-rails-presets";
import { firstPartyEntries, type FirstPartyEntry } from "./first-party";
import { SECTIONS, SOURCES_GROUP, SUBS, UNIVERSES, subHref } from "./taxonomy";

/** What the sidebar draws: computed on the server, passed to the client shell. */
export type UsageNavSub = { id: string; label: string; icon: string; href: string; count: number; /** Pages of Dahomey items filed here: they light this row. */ pages?: string[] };
export type UsageNavSection = { id: string; universe: string; label: string; count: number; subs: UsageNavSub[] };
export type UsageNav = {
  universes: { id: string; label: string; icon: string; count: number }[];
  sections: UsageNavSection[];
  /** « Par source »: the Dahomey collections, then the imported ones. */
  sources: { id: string; label: string; icon: string; count: number; rows: { id: string; label: string; icon: string; href: string; count: number }[] };
  /** Installable items: every universe but Ressources. */
  total: number;
};

const read = (file: string) => JSON.parse(readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), file), "utf8"));

/** Imported items per sub-section, from the `usage` field the importer writes into each meta.json. */
function importedBySub(): Map<string, { source: string; item: ImportedItem }[]> {
  const out = new Map<string, { source: string; item: ImportedItem }[]>();
  for (const s of IMPORTED_SOURCES) {
    const meta = read(`lib/imported/${s.id}/meta.json`) as ImportedMeta;
    for (const item of meta.items) {
      if (!item.usage) throw new Error(`usage: ${s.id}/${item.slug} has no usage (run node scripts/import-registry/usage/classify.mjs)`);
      out.set(item.usage, [...(out.get(item.usage) ?? []), { source: s.id, item }]);
    }
  }
  return out;
}

/** Entries counted from a library's own index, by sub-section id. */
function libraryCounts(): Record<string, number> {
  const sounds = readSoundSummary();
  const sound = (id: string) => sounds?.categories.find((c) => c.id === id)?.count ?? 0;
  const illus = readIlluIndex()?.entries ?? [];
  const iso = (theme: keyof typeof ISO_THEMES) => FIGURES.filter((f) => (ISO_THEMES[theme].categories as readonly string[]).includes(f.category)).length;
  const style = (s: keyof typeof ILLU_STYLES) => illus.filter((e) => (ILLU_STYLES[s].libs as readonly string[]).includes(e.lib)).length;
  return {
    "res-icones": readIconSummary()?.total ?? 0,
    "res-logos": readLogoSummary()?.total ?? 0,
    "res-drapeaux": readFlagSummary()?.total ?? 0,
    "res-signes": SIGN_COUNT,
    "geo-cartes": MAP_COUNT,
    "il-iso-tech": iso("technologie"),
    "il-iso-eco": iso("economie"),
    "il-iso-industrie": iso("industrie"),
    "il-iso-vie": iso("vie-quotidienne"),
    "il-iso-afrique": iso("afrique"),
    "il-personnages": style("personnages"),
    "il-griffonnages": style("griffonnages"),
    "il-plat": style("a-plat"),
    "il-diagrammes": DIAGRAM_COUNT,
    "il-3d": MODEL_3D_COUNT,
    "av-bots": BOT_CURATED_COUNT,
    "av-mascottes": MASCOT_NAV_COUNT,
    "out-formes": SHAPE_NAMES.length,
    "out-lumiere": LIGHT_RAILS_PRESETS.length,
    // The UI sounds of the sound library join the beUI sound components on one page.
    "son-interface": sound("ui"),
    "son-voix": sound("voice"),
    "son-impacts": sound("impacts"),
    "son-jingles": sound("jingles"),
    "son-arcade": sound("arcade"),
    "son-cartes": sound("tabletop"),
    "son-objets": sound("objects"),
    "son-ambiance": sound("ambience"),
    "son-pas": sound("footsteps"),
    "son-scifi": sound("scifi"),
  };
}

let firstParty: Map<string, FirstPartyEntry[]> | undefined;
function firstPartyBySub() {
  if (!firstParty) {
    firstParty = new Map();
    for (const e of firstPartyEntries()) firstParty.set(e.sub, [...(firstParty.get(e.sub) ?? []), e]);
  }
  return firstParty;
}

/** The Dahomey collections listed first under « Par source », each with its own icon. */
const HOUSE_COLLECTIONS = [
  { id: "dh-blocs", label: "Blocs Dahomey", icon: "Layers2", href: "/blocs", collection: "Blocs Dahomey" },
  { id: "dh-animations", label: "Animations et transitions", icon: "Film", href: "/animations", collection: "Animations et transitions" },
  { id: "dh-agenda", label: "Agenda", icon: "CalendarFold", href: "/agenda", collection: "Agenda" },
  { id: "dh-signature", label: "Signature et émargement", icon: "FileSignature", href: "/signature", collection: "Signature et émargement" },
  { id: "dh-ia", label: "Assistant IA", icon: "BrainCog", href: "/ia", collection: "Assistant IA" },
  { id: "dh-graphiques", label: "Graphiques Dahomey", icon: "ChartLine", href: "/graphiques", collection: "Graphiques" },
  { id: "dh-donnees", label: "Données et clavier", icon: "DatabaseZap", href: "/donnees", collection: "Données et clavier" },
  { id: "dh-coque", label: "Coque et réglages", icon: "AppWindow", href: "/coque", collection: "Coque et réglages" },
  { id: "dh-sections", label: "Sections marketing", icon: "Store", href: "/sections", collection: "Sections marketing" },
  { id: "dh-icones-animees", label: "Icônes animées", icon: "Vibrate", href: "/icones-animees", collection: "Icônes animées" },
  { id: "dh-gestion", label: "Kanban et finance", icon: "Kanban", href: "/gestion", collection: "Kanban et finance" },
  { id: "dh-editeur", label: "Éditeur et diapositives", icon: "FilePenLine", href: "/editeur", collection: "Éditeur et diapositives" },
  { id: "dh-conformite-formation", label: "Conformité et formation", icon: "ShieldHalf", href: "/conformite-formation", collection: "Conformité et formation" },
  { id: "dh-vitrine", label: "Vitrine et navigation", icon: "Signpost", href: "/vitrine", collection: "Vitrine et navigation" },
  { id: "dh-lumieres", label: "Lumières", icon: "SunDim", href: "/lumieres", collection: "Lumières" },
] as const;

/** Each imported collection's row icon under « Par source » (lucide, unique in the sidebar). */
const SOURCE_ICONS: Record<string, string> = {
  atomloader: "Atom", hairline: "PenLine", helpmarq: "Sprout", glint: "Gem", spaceui: "Rabbit", kindui: "Feather", uilayouts: "LayoutPanelLeft",
  watermelon: "Citrus", dicebear: "Drama", cojeev: "Sticker", evilcharts: "Skull", devl: "Terminal", onlytype: "TypeOutline", knowns: "Eclipse",
  vipui: "Crown", vipcharts: "Lollipop", beui: "Waves", smoothui: "Flower2", karaui: "Leaf", calmui: "Mountain", avara: "Bird", aicanvas: "PaintRoller", andromeda: "Telescope",
  bjork: "Diamond",
  taut: "Fingerprint",
  chartory: "ChartNetwork",
  gooseui: "Egg",
  assistantui: "MessageSquareDashed",
  reactaria: "Accessibility",
  reactframe: "Proportions",
  pdfcn: "ReceiptText",
  themesdev: "SwatchBook",
  organui: "Stethoscope",
  mdxcn: "SquareDashed",
  editorcn: "Pilcrow",
  formbuilder: "ClipboardPenLine",
  ogimagecn: "RectangleHorizontal",
  snapcn: "Clapperboard",
  wideset: "AppWindowMac",
  affectui: "SmilePlus",
  bevel: "NotebookPen",
  caliperui: "DraftingCompass",
  chamaac: "Flame",
  crucible: "Anvil",
  davinciui: "Palette",
  devsloka: "Ghost",
  eldoraui: "Flower",
  elements: "FlaskConical",
  fancy: "Origami",
  furin: "Wind",
  geturui: "GalleryVerticalEnd",
  ghostui: "Mailbox",
  kavynui: "Contrast",
  klar: "PencilRuler",
  mangacn: "BookOpenText",
  neobrutal: "Hammer",
  neonui: "ServerCog",
  neumorphism: "Squircle",
  odysseyui: "Sailboat",
  optics: "Aperture",
  panelui: "PanelTopDashed",
  persianlabs: "PilcrowLeft",
  quill: "Pen",
  soonish: "Timer",
  tweenly: "Move3d",
  uai: "Kayak",
  uibrik: "BrickWall",
  uiception: "LayoutTemplate",
  evilbuttons: "Bomb",
  "fancyui-rama": "Gift",
  fibo: "Shell",
  filtersui: "ListFilter",
  fluidfunctionalism: "Blend",
};

let nav: UsageNav | undefined;

/** The sidebar tree with its real counts. Computed once per server process (pages are static). */
export function usageNav(): UsageNav {
  if (nav) return nav;
  const imported = importedBySub();
  const house = firstPartyBySub();
  const library = libraryCounts();
  const sections = SECTIONS.map((section) => {
    const subs = section.subs
      .map((sub) => ({
        id: sub.id,
        label: sub.label,
        icon: sub.icon,
        href: subHref({ ...sub, section }),
        count: (imported.get(sub.id)?.length ?? 0) + (house.get(sub.id)?.length ?? 0) + (library[sub.id] ?? 0),
        pages: (house.get(sub.id) ?? []).flatMap((e) => [e.href.split("#")[0], ...(e.also ?? [])]).filter((h) => h.startsWith("/docs/")),
      }))
      .filter((s) => s.count > 0);
    return { id: section.id, universe: section.universe, label: section.label, count: subs.reduce((n, s) => n + s.count, 0), subs };
  }).filter((s) => s.subs.length > 0);
  const universes = UNIVERSES.map((u) => ({ id: u.id, label: u.label, icon: u.icon, count: sections.filter((s) => s.universe === u.id).reduce((n, s) => n + s.count, 0) }));
  const total = universes.filter((u) => UNIVERSES.find((x) => x.id === u.id)?.installable !== false).reduce((n, u) => n + u.count, 0);
  const counts = new Map<string, number>();
  for (const e of [...house.values()].flat()) counts.set(e.collection, (counts.get(e.collection) ?? 0) + 1);
  const rows = [
    ...HOUSE_COLLECTIONS.map((c) => ({ id: c.id, label: c.label, icon: c.icon, href: c.href, count: counts.get(c.collection) ?? 0 })),
    ...IMPORTED_SOURCES.map((s) => ({ id: s.id, label: s.title, icon: SOURCE_ICONS[s.id] ?? "Box", href: `/collections/${s.route}`, count: s.count })),
  ];
  nav = { universes, sections, sources: { ...SOURCES_GROUP, count: rows.reduce((n, r) => n + r.count, 0), rows }, total };
  return nav;
}

/** The generated sub-sections: those without a library page of their own. */
export function usagePages() {
  return SUBS.filter((s) => !s.href).map((s) => ({ section: s.section.slug, sub: s.slug }));
}

export type UsagePage = { meta: ImportedMeta; house: FirstPartyEntry[]; library?: { count: number; href: string; text: string; link: string } };

/** A sub-section's catalogue: its imported items gathered from every source (each keeps its page and licence), and the Dahomey items it links to. */
export async function usagePage(sectionSlug: string, subSlug: string): Promise<UsagePage | null> {
  const sub = SUBS.find((s) => s.section.slug === sectionSlug && s.slug === subSlug && !s.href);
  if (!sub) return null;
  const members = importedBySub().get(sub.id) ?? [];
  const sources = [...new Set(members.map((m) => m.source))];
  const metas = new Map(await Promise.all(sources.map(async (id) => [id, (await importedMeta(IMPORTED_SOURCES.find((s) => s.id === id)!.route))!] as const)));
  const items = members.map(({ source, item }) => {
    const m = metas.get(source)!;
    const p = m.preview;
    const stage = {
      props: { ...p.props, ...p.perItem?.[item.slug] },
      className: p.className,
      width: p.categoryWidth?.[item.category] ?? p.width,
      frame: p.categoryFrame?.[item.category] ?? p.frame,
      size: p.categorySize?.[item.category] ?? p.size ?? "md",
      interactive: p.interactive,
    };
    return { ...item, category: source, source, route: m.page.route, stage };
  });
  const house = firstPartyBySub().get(sub.id) ?? [];
  const library = sub.id === "son-interface" ? { count: libraryCounts()["son-interface"], href: "/sons?categorie=ui", text: "sons d'interface de la sonothèque complètent cette page.", link: "Écouter les sons d'interface" } : undefined;
  const count = items.length + house.length + (library?.count ?? 0);
  const first = metas.get(sources[0]);
  const meta: ImportedMeta = {
    id: sub.id,
    name: sources.map((s) => metas.get(s)!.name).join(", "),
    homepage: first?.homepage ?? "",
    licence: first?.licence ?? { spdx: "MIT", copyright: "", url: "" },
    credits: sources.map((s) => ({ name: metas.get(s)!.name, homepage: metas.get(s)!.homepage, licence: metas.get(s)!.licence })),
    page: {
      route: `${sub.section.slug}/${sub.slug}`,
      title: sub.label,
      section: "composants",
      icon: sub.icon,
      lead: `éléments réunis par usage${sources.length ? ` depuis ${sources.length + (house.length ? 1 : 0)} collection${sources.length + (house.length ? 1 : 0) > 1 ? "s" : ""}` : ""}. Chaque élément garde sa page, sa source et sa licence.`,
      ...(library ? { notice: { text: `${library.count} ${library.text}`, href: library.href, link: library.link } } : {}),
    },
    // Each item keeps its own source's preview layout (item.stage); a source's group takes its items' usual size.
    preview: {
      size: "md",
      interactive: true,
      categorySize: Object.fromEntries(
        sources.map((s) => {
          const sizes = items.filter((i) => i.source === s).map((i) => i.stage.size);
          const top = (["lg", "md", "sm"] as const).map((z) => [z, sizes.filter((x) => x === z).length] as const).sort((a, b) => b[1] - a[1])[0][0];
          return [s, top];
        }),
      ),
    },
    count,
    categories: sources.map((s) => ({ id: s, label: metas.get(s)!.name, count: items.filter((i) => i.source === s).length })),
    items,
  };
  return { meta, house, library };
}

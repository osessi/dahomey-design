import type { MetadataRoute } from "next";
import { getItems } from "@/lib/registry";
import { itemHref } from "@/lib/site/nav";
import { SITE_URL } from "@/lib/site/install";
import { source } from "@/lib/source";
import { CAL_ITEMS } from "@/lib/calendar/items";
import { DATA_ITEMS } from "@/lib/data/items";
import { APP_ITEMS } from "@/lib/app/items";
import { ANIMATED_ICON_ITEMS } from "@/lib/animated-icons/items";
import { WORK_ITEMS } from "@/lib/work/items";
import { EDITOR_ITEMS } from "@/lib/editor/items";
import { COMPLIANCE_LMS_ITEMS } from "@/lib/compliance-lms/items";
import { REFINED_ITEMS } from "@/lib/refined/items";
import { LUMIERE_ITEMS } from "@/lib/lumieres/items";
import { SIGN_ITEMS } from "@/lib/sign/meta";
import { CHART_ITEMS } from "@/lib/charts/items";
import { SECTION_ITEMS } from "@/lib/sections/items";
import { IA_ITEMS } from "@/lib/ia/items";
import { DIAGRAM_META } from "@/lib/diagrams/meta";
import { MOTION_ITEMS } from "@/lib/motion/meta";
import { importedPaths } from "@/lib/imported/source";
import { usageHref, SUBS } from "@/lib/usage/taxonomy";
import { MAP_ITEMS } from "@/lib/maps/meta";
import { itemPagePaths } from "@/lib/item-pages/families";
import { LOCALE_INFO, LOCALES, localizedPath } from "@/i18n/locales";

/** Every public page: home, guides, item pages, the isometric catalogue, Pro and the privacy page (never /dev). */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...source.getPages().map((page) => page.url), ...getItems().map((item) => itemHref(item.name)), "/isometriques", "/pro", "/bots", "/mascottes", "/icons", "/confidentialite", "/signes-du-fa", "/logos", "/drapeaux", "/diagrammes", "/blocs", ...DIAGRAM_META.map((d) => `/diagrammes/${d.slug}`), "/animations", ...MOTION_ITEMS.map((m) => `/animations/${m.slug}`), "/agenda", ...CAL_ITEMS.map((i) => `/agenda/${i.slug}`), "/signature", ...SIGN_ITEMS.map((i) => `/signature/${i.slug}`), "/graphiques", ...CHART_ITEMS.map((i) => `/graphiques/${i.slug}`), "/sections", ...SECTION_ITEMS.map((i) => `/sections/${i.slug}`), "/ia", ...IA_ITEMS.map((i) => `/ia/${i.slug}`), "/donnees", ...DATA_ITEMS.map((i) => `/donnees/${i.slug}`), "/coque", ...APP_ITEMS.map((i) => `/coque/${i.slug}`), "/icones-animees", ...ANIMATED_ICON_ITEMS.map((i) => `/icones-animees/${i.slug}`), "/gestion", ...WORK_ITEMS.map((i) => `/gestion/${i.slug}`), "/vitrine", ...REFINED_ITEMS.map((i) => `/vitrine/${i.slug}`), "/lumieres", ...LUMIERE_ITEMS.map((i) => `/lumieres/${i.slug}`), "/conformite-formation", ...COMPLIANCE_LMS_ITEMS.map((i) => `/conformite-formation/${i.slug}`), "/editeur", ...EDITOR_ITEMS.map((i) => `/editeur/${i.slug}`), "/sons", ...importedPaths(), "/cartes", ...MAP_ITEMS.map((i) => `/cartes/${i.slug}`), "/outils/formes", "/outils/lumiere", "/outils/degrades", "/illustrations", ...itemPagePaths(), ...SUBS.filter((s) => !s.href).map((s) => usageHref(s.section, s))];
  // Each page lists its versions in every language (hreflang); French keeps the unprefixed URL.
  const absolute = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;
  return [...new Set(paths)].map((path) => ({
    url: absolute(path),
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [LOCALE_INFO[l].tag, absolute(localizedPath(path, l))])) },
  }));
}

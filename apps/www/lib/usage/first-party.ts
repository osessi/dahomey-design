import { ANIMATED_ICON_ITEMS, animatedIconHref } from "@/lib/animated-icons/items";
import { APP_ITEMS, appHref } from "@/lib/app/items";
import { BLOCKS } from "@/lib/blocks/catalog";
import { CAL_ITEMS, calHref } from "@/lib/calendar/items";
import { CHART_ITEMS, chartHref } from "@/lib/charts/items";
import { DATA_ITEMS, dataHref } from "@/lib/data/items";
import { IA_ITEMS, iaHref } from "@/lib/ia/items";
import { MAP_COMPONENTS } from "@/lib/maps/meta";
import { MOTION_ANIMATIONS } from "@/lib/motion/meta";
import { getItems } from "@/lib/registry";
import { SECTION_ITEMS, sectionHref } from "@/lib/sections/items";
import { SIGN_COMPONENTS } from "@/lib/sign/meta";
import { displayTitle, itemHref, variantParent } from "@/lib/site/nav";
import { WORK_ITEMS, workHref } from "@/lib/work/items";
import { EDITOR_ITEMS, editorHref } from "@/lib/editor/items";
import { COMPLIANCE_LMS_ITEMS, complianceLmsHref } from "@/lib/compliance-lms/items";
import { REFINED_ITEMS, refinedHref } from "@/lib/refined/items";
import { LUMIERE_ITEMS, lumiereHref } from "@/lib/lumieres/items";

/** A Dahomey item in a usage sub-section: it keeps its own page, the sub-section links to it. */
export type FirstPartyEntry = { sub: string; collection: string; slug: string; title: string; lead: string; href: string; /** Its variants' pages (orb-sleeping…), which light the same row. */ also?: string[] };

/** The house components, by registry name. Variants (orb-sleeping…) fold into their parent. */
const PRIMITIVES: Record<string, string> = {
  button: "blocs-boutons", input: "f-champs", textarea: "f-zones", label: "f-champs", checkbox: "f-cases", "radio-group": "f-cases",
  switch: "f-interrupteurs", select: "f-listes", "fa-sign": "a-icones", "fa-loader": "ch-interface", "avatar-du": "av-composants",
  tabs: "n-onglets", accordion: "n-accordeons", card: "a-cartes", badge: "r-badges", avatar: "av-composants", table: "d-tableaux",
  kbd: "a-clavier", dialog: "r-fenetres", tooltip: "r-infobulles", toast: "r-notifications", "bot-avatar": "av-composants", icon: "a-icones",
  "bot-3d": "av-composants", flag: "a-icones", orb: "ia-orbes", silver: "blocs-cadres",
};
const BLOCK_SUBS: Record<string, string> = {
  "floating-header": "blocs-en-tetes", "nav-dropdown": "blocs-menus", "mobile-menu": "blocs-menus", "page-rails": "n-sommaires", "ticket-footer": "blocs-pieds",
  "chamfer-frame": "blocs-cadres", "chamfer-cta": "blocs-boutons", "focus-frame-button": "blocs-boutons", "slant-morph-button": "blocs-boutons",
  "icon-trail-button": "blocs-boutons", "loader-line-fold": "ch-interface", diamond: "blocs-cadres",
};
const MOTION_SUBS: Record<string, string> = {
  apparitions: "an-apparitions", texte: "an-texte", nombres: "an-chiffres", defilement: "an-defilement", survol: "an-curseurs",
  transitions: "an-transitions", chargement: "ch-squelettes", ia: "ia-raisonnement",
};
const MOTION_ITEM: Record<string, string> = { magnetic: "an-survol", "progress-steps": "n-etapes", "scroll-progress": "n-sommaires", "active-marker": "n-onglets" };
const CAL_SUBS: Record<string, string> = { application: "c-vues", vues: "c-vues", selecteurs: "c-selecteurs", reservation: "c-reservation" };
const DATA_SUBS: Record<string, string> = { tableaux: "d-tableaux", filtres: "d-filtres", import: "d-tableaux", clavier: "n-commandes" };
const DATA_ITEM: Record<string, string> = { autocomplete: "f-champs", "token-input": "f-etiquettes", "kbd-shortcuts": "a-clavier" };
const SIGN_SUBS: Record<string, string> = { signature: "doc-signature", documents: "doc-documents", emargement: "doc-signature", verification: "doc-signature" };
const IA_SUBS: Record<string, string> = { saisie: "ia-saisie", voix: "ia-voix", conversation: "ia-conversation", agents: "ia-agents" };
const APP_ITEM: Record<string, string> = {
  "app-shell": "ecrans-coques", "nav-rail": "n-laterales", "unsaved-changes-bar": "f-confirmation", "feature-gate": "co-abonnements",
  "settings-layout": "ecrans-reglages", "notification-preferences": "ecrans-reglages", "team-members": "col-membres", "api-keys": "d-dev",
  webhooks: "d-dev", "audit-log": "d-journaux", "notification-center": "r-notifications", "setup-checklist": "ecrans-accueil",
  "onboarding-steps": "n-etapes", "otp-input": "f-code", "success-burst": "r-succes",
};
const WORK_ITEM: Record<string, string> = {
  kanban: "col-projets", "issue-list": "col-projets", "invoice-editor": "co-factures", "invoice-pdf": "co-factures", "transactions-table": "co-factures",
  "payment-card": "co-paiement", "currency-input": "f-nombres", amount: "an-chiffres",
};
const EDITOR_ITEM: Record<string, string> = {
  "rich-editor": "f-zones", "template-editor": "doc-documents", "slide-layouts": "doc-documents", "slide-editor": "doc-documents", "presentation-mode": "doc-documents",
};
const COMPLIANCE_LMS_ITEM: Record<string, string> = {
  "control-list": "col-conformite", "soa-table": "col-conformite", "trust-center": "col-conformite",
  "scorm-player": "col-education", "lesson-player": "col-education", quiz: "col-education",
};
const CHART_SUBS: Record<string, string> = { courbes: "g-courbes", barres: "g-barres", circulaires: "g-secteurs", indicateurs: "g-radial", avances: "g-composes" };

const must = (map: Record<string, string>, key: string, what: string) => map[key] ?? fail(`usage: no sub-section for ${what} « ${key} » (lib/usage/first-party.ts)`);
function fail(message: string): never {
  throw new Error(message);
}

/** Every first-party item listed in a usage sub-section. Throws when one has no destination. */
export function firstPartyEntries(): FirstPartyEntry[] {
  const items = getItems();
  const parentOf = variantParent(items);
  const out: FirstPartyEntry[] = [];
  for (const item of items) {
    if (parentOf(item.name)) continue;
    const also = items.filter((v) => parentOf(v.name) === item.name).map((v) => itemHref(v.name));
    out.push({ sub: must(PRIMITIVES, item.name, "component"), collection: "Composants Dahomey", slug: item.name, title: displayTitle(item), lead: item.description, href: itemHref(item.name), ...(also.length ? { also } : {}) });
  }
  for (const b of BLOCKS) out.push({ sub: must(BLOCK_SUBS, b.slug, "block"), collection: "Blocs Dahomey", slug: b.slug, title: b.title, lead: b.lead, href: `/blocs#${b.slug}` });
  for (const m of MOTION_ANIMATIONS)
    out.push({ sub: MOTION_ITEM[m.slug] ?? must(MOTION_SUBS, m.family!, "motion family"), collection: "Animations et transitions", slug: m.slug, title: m.title, lead: m.summary, href: `/animations/${m.slug}` });
  for (const c of CAL_ITEMS) out.push({ sub: must(CAL_SUBS, c.section, "calendar section"), collection: "Agenda", slug: c.slug, title: c.title, lead: c.lead, href: calHref(c.slug) });
  for (const d of DATA_ITEMS) out.push({ sub: DATA_ITEM[d.slug] ?? must(DATA_SUBS, d.section, "data section"), collection: "Données et clavier", slug: d.slug, title: d.title, lead: d.lead, href: dataHref(d.slug) });
  for (const s of SIGN_COMPONENTS) out.push({ sub: must(SIGN_SUBS, s.family!, "signature family"), collection: "Signature et émargement", slug: s.slug, title: s.title, lead: s.lead, href: `/signature/${s.slug}` });
  for (const i of IA_ITEMS) out.push({ sub: must(IA_SUBS, i.section, "assistant section"), collection: "Assistant IA", slug: i.slug, title: i.title, lead: i.lead, href: iaHref(i.slug) });
  for (const c of CHART_ITEMS) out.push({ sub: must(CHART_SUBS, c.section, "chart section"), collection: "Graphiques", slug: c.slug, title: c.title, lead: c.lead, href: chartHref(c.slug) });
  for (const a of APP_ITEMS) out.push({ sub: must(APP_ITEM, a.slug, "application item"), collection: "Coque et réglages", slug: a.slug, title: a.title, lead: a.lead, href: appHref(a.slug) });
  for (const s of SECTION_ITEMS) out.push({ sub: s.sub, collection: "Sections marketing", slug: s.slug, title: s.title, lead: s.lead, href: sectionHref(s.slug) });
  for (const a of ANIMATED_ICON_ITEMS) out.push({ sub: "a-icones", collection: "Icônes animées", slug: a.slug, title: a.icon ? `Icône animée « ${a.title} »` : a.title, lead: a.lead, href: animatedIconHref(a.slug) });
  for (const w of WORK_ITEMS) out.push({ sub: must(WORK_ITEM, w.slug, "work item"), collection: "Kanban et finance", slug: w.slug, title: w.title, lead: w.lead, href: workHref(w.slug) });
  for (const e of EDITOR_ITEMS) out.push({ sub: must(EDITOR_ITEM, e.slug, "editor item"), collection: "Éditeur et diapositives", slug: e.slug, title: e.title, lead: e.lead, href: editorHref(e.slug) });
  for (const c of COMPLIANCE_LMS_ITEMS) out.push({ sub: must(COMPLIANCE_LMS_ITEM, c.slug, "compliance or learning item"), collection: "Conformité et formation", slug: c.slug, title: c.title, lead: c.lead, href: complianceLmsHref(c.slug) });
  for (const r of REFINED_ITEMS) out.push({ sub: r.sub, collection: "Vitrine et navigation", slug: r.slug, title: r.title, lead: r.lead, href: refinedHref(r.slug) });
  for (const l of LUMIERE_ITEMS) out.push({ sub: l.sub, collection: "Lumières", slug: l.slug, title: l.title, lead: l.lead, href: lumiereHref(l.slug) });
  for (const m of MAP_COMPONENTS) out.push({ sub: "geo-composants", collection: "Cartes", slug: m.slug, title: m.title, lead: m.lead, href: `/cartes/${m.slug}` });
  return out;
}

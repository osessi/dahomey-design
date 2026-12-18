/*
 * The light family (« Lumières »): one entry per registry item of registry-lumieres.json, with its
 * French and English copy, its API and its accessibility notes. items.test.ts checks this list
 * against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";
import { DEGRADE_ITEMS } from "./items-degrades";

export type LumiereSection = "rails" | "degrades";

export const LUMIERE_SECTIONS: { id: LumiereSection; label: string; en: string }[] = [
  { id: "rails", label: "Rails de lumière", en: "Light rails" },
  { id: "degrades", label: "Dégradés", en: "Gradients" },
];

export type LumiereItem = {
  slug: string;
  section: LumiereSection;
  /** The usage sub-section it is filed under (lib/usage). */
  sub: string;
  title: string;
  lead: string;
  /** Where the idea comes from, said plainly. */
  origin: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
  /** The English copy: same order for a11y, and one text per api row. */
  en: { title: string; lead: string; origin: string; a11y: string[]; api: string[] };
};

/** Which copy a page shows for a locale: French, or English for every other language. */
export function lumiereCopy(item: LumiereItem, locale: string) {
  if (locale === "fr") return { title: item.title, lead: item.lead, origin: item.origin, a11y: item.a11y, api: item.api };
  return { title: item.en.title, lead: item.en.lead, origin: item.en.origin, a11y: item.en.a11y, api: item.api.map((p, i) => ({ ...p, text: item.en.api[i] ?? p.text })) };
}

const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes ajoutées au conteneur." };
const CLASS_EN = "Classes added to the container.";
const LOCALE: ItemProp = { prop: "locale", type: "\"fr\" | \"en\"", default: "\"fr\"", text: "La langue des textes par défaut." };
const LOCALE_EN = "The language of the default copy.";
const LIGHT: ItemProp = { prop: "light", type: "LightRailsProps", text: "Les réglages de la lumière : un préréglage et toute prop de LightRails." };
const LIGHT_EN = "The light settings: a preset and any LightRails prop.";

const DECOR = "La lumière est décorative (aria-hidden) ; seuls les textes et les liens sont lus.";
const DECOR_EN = "The light is decorative (aria-hidden); only the copy and the links are read.";
const STILL = "Sous prefers-reduced-motion, une seule image fixe est rendue ; sans WebGL, un dégradé CSS de mêmes couleurs la remplace.";
const STILL_EN = "Under prefers-reduced-motion a single still frame is drawn; without WebGL, a CSS gradient in the same colours stands in.";
const PAUSE = "Le rendu s'arrête hors de l'écran et dans un onglet caché ; le contexte WebGL est libéré au démontage.";
const PAUSE_EN = "Rendering stops off screen and in a hidden tab; the WebGL context is released on unmount.";
const CONTRAST = "Le texte est posé sur un voile sombre mesuré : contraste d'au moins 4,5:1 sur toute sa surface.";
const CONTRAST_EN = "The copy sits on a measured dark veil: a contrast of at least 4.5:1 across its whole area.";
const ORIGIN = "Shader original Dahomey, écrit de zéro ; l'idée de traits lumineux réglables vient des outils de « light rails » vus ailleurs, sans rien en reprendre.";
const ORIGIN_EN = "An original Dahomey shader written from scratch; the idea of adjustable light strokes comes from light-rail tools seen elsewhere, with nothing taken from them.";

const RAIL_ITEMS: LumiereItem[] = [
  {
    slug: "light-rails",
    section: "rails",
    sub: "an-arriere-plans",
    title: "Rails de lumière",
    lead: "Des faisceaux de traits lumineux dessinés par un shader WebGL : éventail, spirale, cosmos, horizon, rayons, faisceaux ou ondes. Traînées, dérive ou pulsation ; dégradé de 2 à 6 couleurs ; grain, flou, lueur. Net en Retina, neuf préréglages.",
    origin: ORIGIN,
    usage: `import { LightRails } from "@/components/dahomey/lumieres/light-rails"

<LightRails preset="lagune" className="h-[480px] rounded-2xl" />

<LightRails
  shape="spiral"
  motion="flow"
  colors={["#a9c6ff", "#4b5bd6", "#1d2a8a"]}
  rails={32}
  glow={0.6}
/>`,
    a11y: [DECOR, STILL, PAUSE, "Un fond clair passe en rendu « encre » : les traits se posent sur le papier au lieu de s'y ajouter."],
    api: [
      { prop: "preset", type: "\"lagune\" | \"harmattan\" | \"ganvie\" | \"nuit-d-abomey\" | \"soleil-levant\" | \"indigo\" | \"saison-des-pluies\" | \"foret-sacree\" | \"papier\"", text: "Un point de départ nommé ; les autres props le modifient." },
      { prop: "shape", type: "\"fan\" | \"spiral\" | \"cosmos\" | \"horizon\" | \"rays\" | \"beams\" | \"waves\"", default: "\"fan\"", text: "La figure : éventail, spirale, orbites, horizon, rayons, rubans, houle." },
      { prop: "motion", type: "\"trails\" | \"flow\" | \"pulse\" | \"still\"", default: "\"trails\"", text: "Le mouvement : traînées, dérive continue, pulsation, arrêt." },
      { prop: "colors", type: "string[]", text: "Le dégradé à travers les rails, de 2 à 6 couleurs hexadécimales." },
      { prop: "background", type: "string", default: "\"#05061a\"", text: "Le fond ; clair, il passe en rendu encre." },
      { prop: "rails / thickness", type: "number", default: "56 / 1.1", text: "Le nombre de rails (4 à 160) et l'épaisseur des traits en px." },
      { prop: "speed / intensity", type: "number", default: "1 / 1.1", text: "La vitesse (0 à 3) et la quantité de lumière (0,1 à 3)." },
      { prop: "grain / blur / glow", type: "number", default: "0.18 / 0.25 / 0.55", text: "Le grain de film, le flou de profondeur et la lueur, de 0 à 1." },
      { prop: "angle / spread / seed", type: "number", default: "0 / 0.5 / 7", text: "La rotation en degrés, l'ouverture de la figure (0 à 1) et la graine des variations." },
      { prop: "x / y", type: "number", default: "0 / 0", text: "Le décalage du centre de la figure, de -1 à 1 (bords du cadre)." },
      { prop: "paused / stillAt", type: "boolean / number", default: "false / 3.2", text: "Figer l'image ; l'instant montré quand le mouvement est réduit." },
      { prop: "maxDpr", type: "number", default: "2", text: "Le plafond de densité de pixels du rendu." },
      { prop: "ref", type: "Ref<LightRailsHandle>", text: "canvas, time et snapshot(largeur, hauteur) pour exporter l'image." },
      { prop: "children", type: "ReactNode", text: "Un contenu posé par-dessus la lumière." },
      CLASS,
    ],
    en: {
      title: "Light rails",
      lead: "Bundles of luminous strokes drawn by a WebGL shader: fan, spiral, cosmos, horizon, rays, beams or waves. Trails, drift or pulse; a 2 to 6 colour gradient; grain, blur, glow. Sharp on Retina, nine presets.",
      origin: ORIGIN_EN,
      a11y: [DECOR_EN, STILL_EN, PAUSE_EN, "A light background switches to ink rendering: the strokes lie on the paper instead of adding light to it."],
      api: [
        "A named starting point; the other props change it.",
        "The figure: fan, spiral, orbits, horizon, rays, ribbons, swell.",
        "The motion: trails, continuous drift, pulse, still.",
        "The gradient across the rails, 2 to 6 hex colours.",
        "The background; a light one switches to ink rendering.",
        "The number of rails (4 to 160) and the stroke thickness in px.",
        "The speed (0 to 3) and the amount of light (0.1 to 3).",
        "Film grain, depth blur and glow, from 0 to 1.",
        "The rotation in degrees, the opening of the figure (0 to 1) and the variation seed.",
        "The shift of the figure's centre, from -1 to 1 (frame edges).",
        "Freeze the frame; the moment shown when motion is reduced.",
        "The cap on the rendering pixel density.",
        "canvas, time and snapshot(width, height) to export the image.",
        "Content laid over the light.",
        CLASS_EN,
      ],
    },
  },
  {
    slug: "light-rails-hero",
    section: "rails",
    sub: "blocs-heros",
    title: "Héros lumineux",
    lead: "Un héros de landing pleine largeur : les rails tombent derrière un titre, une ligne d'accroche et deux actions. Un voile sombre tient le texte lisible, la lumière garde la moitié libre de l'écran.",
    origin: ORIGIN,
    usage: `import { LightRailsHero } from "@/components/dahomey/lumieres/light-rails-hero"

<LightRailsHero
  eyebrow="Nouveau · Studio de lumière"
  title="Des fonds qui respirent, réglés en une minute."
  lead="Choisis une figure, trois couleurs, exporte. Le code suit."
  primary={{ label: "Ouvrir le studio", href: "/outils/lumiere" }}
  secondary={{ label: "Voir les préréglages", href: "/lumieres" }}
  light={{ preset: "lagune" }}
/>`,
    a11y: [DECOR, CONTRAST, "Le titre est un h1 (prop as pour un h2) ; les actions sont de vrais liens.", STILL],
    api: [
      { prop: "eyebrow / title / lead", type: "ReactNode", text: "La ligne au-dessus, le titre, l'accroche." },
      { prop: "primary / secondary", type: "{ label, href }", text: "Les deux actions." },
      { prop: "as", type: "\"h1\" | \"h2\"", default: "\"h1\"", text: "Le niveau du titre." },
      { prop: "align", type: "\"start\" | \"center\"", default: "\"start\"", text: "Le texte à gauche (lumière à droite) ou au centre." },
      LIGHT,
      LOCALE,
      CLASS,
    ],
    en: {
      title: "Light hero",
      lead: "A full-width landing hero: the rails fall behind a title, a lead line and two actions. A dark veil keeps the copy readable, the light keeps the free half of the screen.",
      origin: ORIGIN_EN,
      a11y: [DECOR_EN, CONTRAST_EN, "The title is an h1 (as prop for an h2); the actions are real links.", STILL_EN],
      api: ["The line above, the title, the lead.", "The two actions.", "The title level.", "Copy on the left (light on the right) or centred.", LIGHT_EN, LOCALE_EN, CLASS_EN],
    },
  },
  {
    slug: "light-rails-poster",
    section: "rails",
    sub: "m-images",
    title: "Affiche lumineuse",
    lead: "Une affiche au format 4:5 : la lumière occupe le haut, le titre en grand en bas, la date, le lieu et une ligne de programme. Prête pour une capture ou une impression.",
    origin: ORIGIN,
    usage: `import { LightRailsPoster } from "@/components/dahomey/lumieres/light-rails-poster"

<LightRailsPoster
  kicker="Rencontres du design"
  title="Lumières de Cotonou"
  date="14 – 16 mai 2027"
  place="Institut français, Cotonou"
  lines={["Conférences", "Ateliers", "Projections"]}
  light={{ preset: "soleil-levant" }}
/>`,
    a11y: [DECOR, CONTRAST, "L'affiche est un article : titre en h2, date dans un élément time quand dateTime est fourni.", STILL],
    api: [
      { prop: "kicker / title", type: "string", text: "La ligne au-dessus et le titre." },
      { prop: "date / dateTime", type: "string", text: "La date affichée et sa forme ISO pour l'élément time." },
      { prop: "place", type: "string", text: "Le lieu." },
      { prop: "lines", type: "string[]", text: "Le programme, en trois mots ou moins chacun." },
      LIGHT,
      LOCALE,
      CLASS,
    ],
    en: {
      title: "Light poster",
      lead: "A 4:5 poster: the light fills the top, the large title sits at the bottom, with the date, the place and a programme line. Ready for a capture or a print.",
      origin: ORIGIN_EN,
      a11y: [DECOR_EN, CONTRAST_EN, "The poster is an article: title in an h2, date in a time element when dateTime is given.", STILL_EN],
      api: ["The line above and the title.", "The shown date and its ISO form for the time element.", "The place.", "The programme, three words or fewer each.", LIGHT_EN, LOCALE_EN, CLASS_EN],
    },
  },
  {
    slug: "light-rails-report-cover",
    section: "rails",
    sub: "doc-documents",
    title: "Couverture de rapport",
    lead: "Une couverture au format A4 sur papier clair : des rails à l'encre dans le haut, le titre, le sous-titre, l'organisation, l'année et la référence. Rendu encre, sobre et imprimable.",
    origin: ORIGIN,
    usage: `import { LightRailsReportCover } from "@/components/dahomey/lumieres/light-rails-report-cover"

<LightRailsReportCover
  label="Rapport annuel"
  title="L'eau à Cotonou"
  subtitle="Accès, qualité et usages dans les quartiers lacustres"
  organisation="Observatoire urbain du littoral"
  year="2026"
  reference="OUL-RA-2026"
/>`,
    a11y: [DECOR, "Texte encre sur papier clair, contraste supérieur à 10:1 ; la lumière reste dans le tiers haut, sous aucun texte.", "La couverture est un article titré (h1 par défaut).", STILL],
    api: [
      { prop: "label / title / subtitle", type: "string", text: "Le type de document, le titre et le sous-titre." },
      { prop: "organisation / year / reference", type: "string", text: "L'émetteur, l'année et la référence." },
      { prop: "as", type: "\"h1\" | \"h2\"", default: "\"h1\"", text: "Le niveau du titre." },
      LIGHT,
      LOCALE,
      CLASS,
    ],
    en: {
      title: "Report cover",
      lead: "An A4 cover on light paper: ink rails at the top, the title, subtitle, organisation, year and reference. Ink rendering, sober and printable.",
      origin: ORIGIN_EN,
      a11y: [DECOR_EN, "Ink copy on light paper, contrast above 10:1; the light stays in the top third, under no text.", "The cover is a titled article (h1 by default).", STILL_EN],
      api: ["The document type, the title and the subtitle.", "The issuer, the year and the reference.", "The title level.", LIGHT_EN, LOCALE_EN, CLASS_EN],
    },
  },
  {
    slug: "light-rails-band",
    section: "rails",
    sub: "blocs-appels",
    title: "Bandeau de section",
    lead: "Un bandeau bas et large entre deux sections : une houle de lumière, un titre court, une phrase et une action. Il s'empile sur mobile.",
    origin: ORIGIN,
    usage: `import { LightRailsBand } from "@/components/dahomey/lumieres/light-rails-band"

<LightRailsBand
  title="Prêt pour la saison des pluies ?"
  text="Les nouvelles cartes d'alerte arrivent le 1er avril."
  action={{ label: "S'inscrire", href: "/alertes" }}
  light={{ preset: "saison-des-pluies" }}
/>`,
    a11y: [DECOR, CONTRAST, "Une section nommée par son titre (h2) ; l'action est un vrai lien.", STILL],
    api: [
      { prop: "title / text", type: "ReactNode", text: "Le titre et la phrase." },
      { prop: "action", type: "{ label, href }", text: "L'action." },
      LIGHT,
      CLASS,
    ],
    en: {
      title: "Section band",
      lead: "A low, wide band between two sections: a swell of light, a short title, a sentence and an action. It stacks on mobile.",
      origin: ORIGIN_EN,
      a11y: [DECOR_EN, CONTRAST_EN, "A section named by its title (h2); the action is a real link.", STILL_EN],
      api: ["The title and the sentence.", "The action.", LIGHT_EN, CLASS_EN],
    },
  },
  {
    slug: "light-rails-promo",
    section: "rails",
    sub: "a-cartes",
    title: "Carte promo",
    lead: "Une carte d'offre : la lumière en tête, une pastille, le titre, une ligne, le prix et un bouton. Pour une offre de lancement, un abonnement, un événement.",
    origin: ORIGIN,
    usage: `import { LightRailsPromo } from "@/components/dahomey/lumieres/light-rails-promo"

<LightRailsPromo
  badge="Offre de lancement"
  title="Studio Pro"
  text="Exports 4K, vidéo et préréglages partagés."
  price="9 000 FCFA / mois"
  action={{ label: "Commencer", href: "/pro" }}
  light={{ preset: "nuit-d-abomey" }}
/>`,
    a11y: [DECOR, CONTRAST, "Une carte article titrée (h3 par défaut) ; le bouton est un vrai lien.", STILL],
    api: [
      { prop: "badge / title / text", type: "string", text: "La pastille, le titre, la ligne." },
      { prop: "price", type: "string", text: "Le prix affiché." },
      { prop: "action", type: "{ label, href }", text: "L'action." },
      { prop: "as", type: "\"h2\" | \"h3\"", default: "\"h3\"", text: "Le niveau du titre." },
      LIGHT,
      CLASS,
    ],
    en: {
      title: "Promo card",
      lead: "An offer card: the light at the top, a badge, the title, a line, the price and a button. For a launch offer, a subscription, an event.",
      origin: ORIGIN_EN,
      a11y: [DECOR_EN, CONTRAST_EN, "A titled article card (h3 by default); the button is a real link.", STILL_EN],
      api: ["The badge, the title, the line.", "The shown price.", "The action.", "The title level.", LIGHT_EN, CLASS_EN],
    },
  },
];

/** The gradients half (lib/lumieres/items-degrades.ts), in this family's shape. */
const GRADIENT_ITEMS: LumiereItem[] = DEGRADE_ITEMS.map((d) => ({
  slug: d.slug,
  section: "degrades",
  sub: d.sub,
  title: d.title,
  lead: d.lead,
  origin: d.origin,
  usage: d.usage,
  a11y: d.a11y,
  api: d.api,
  en: { title: d.titleEn, lead: d.leadEn, origin: "An original Dahomey creation: colours computed in OKLCH, no file or preset taken from elsewhere.", a11y: d.a11y, api: d.api.map((p) => p.text) },
}));

export const RAIL_COUNT = RAIL_ITEMS.length;
export const LUMIERE_ITEMS: LumiereItem[] = [...RAIL_ITEMS, ...GRADIENT_ITEMS];

export const LUMIERE_COUNT = LUMIERE_ITEMS.length;

export const lumiereHref = (slug: string) => `/lumieres/${slug}`;

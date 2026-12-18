/*
 * « Lumière et dégradés », the gradients half: one entry per item of registry-lumieres-degrades.json,
 * in the shape of the showcase items (lib/refined/items.ts) with an English title and lead.
 * items-degrades.test.ts checks this list against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type DegradeItem = {
  slug: string;
  section: "degrades";
  /** The usage sub-section it is filed under (lib/usage). */
  sub: string;
  title: string;
  titleEn: string;
  lead: string;
  leadEn: string;
  /** Where the idea comes from, said plainly. */
  origin: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes ajoutées au conteneur." };
const COLORS: ItemProp = { prop: "colors", type: "string[]", default: "couleurs du thème", text: "Deux à huit couleurs CSS : hex, var(--jeton), oklch()…" };
const LOCALE: ItemProp = { prop: "locale", type: "\"fr\" | \"en\"", default: "\"fr\"", text: "La langue des textes intégrés." };
const ORIGIN = "Création Dahomey : couleurs calculées en OKLCH, aucun fichier ni préréglage repris d'ailleurs.";
const DECOR = "Décor seulement : aria-hidden, aucun événement de pointeur.";
const PAUSE = "L'animation s'arrête hors de l'écran, dans un onglet caché et sous prefers-reduced-motion.";

export const DEGRADE_ITEMS: DegradeItem[] = [
  {
    slug: "mesh-gradient",
    section: "degrades",
    sub: "an-arriere-plans",
    title: "Dégradé maillé animé",
    titleEn: "Animated mesh gradient",
    lead: "De larges masses de couleur qui dérivent très lentement, mêlées en OKLab, à peine pliées par un bruit doux, avec un grain fin et un tramage contre les bandes. WebGL brut, sans dépendance ; une version CSS du même maillage s'affiche avant le premier rendu et sans WebGL.",
    leadEn: "Wide masses of colour drifting very slowly, blended in OKLab, gently bent by soft noise, with fine grain and dithering against banding. Raw WebGL, no dependency; a CSS version of the same mesh shows before the first frame and without WebGL.",
    origin: ORIGIN,
    usage: `import { MeshGradient } from "@/components/dahomey/lumieres/mesh-gradient"

<div className="relative h-[480px]">
  <MeshGradient
    className="absolute inset-0"
    // Sans colors : le fond de la page et une masse de la couleur du thème.
    colors={["#2a1a14", "#2a1a14", "#2a1a14", "#a5502a", "#3b2f4a"]}
    points={[{ x: 100, y: 0 }, { x: 0, y: 100 }, { x: 55, y: 55 }, { x: -6, y: -14 }, { x: 106, y: 112 }]}
  />
</div>`,
    a11y: [
      DECOR,
      PAUSE + " Sous mouvement réduit, une image fixe est dessinée.",
      "Sans WebGL (ou si le contexte est perdu), le maillage CSS reste affiché : jamais d'écran vide.",
      "Rendu net en Retina (densité plafonnée à 2) ; le contexte WebGL est libéré au démontage.",
    ],
    api: [
      COLORS,
      { prop: "points", type: "{ x, y }[]", text: "La place de chaque couleur, en pourcentage (de -50 à 150 : hors du cadre, la couleur entre par le bord) ; sinon une répartition tirée de seed." },
      { prop: "speed", type: "number", default: "0.12", text: "Vitesse de la dérive : 0 immobile, 1 vif." },
      { prop: "noiseScale", type: "number", default: "0.8", text: "Taille des plis : sous 1 larges et lents, au-dessus de 2 serrés." },
      { prop: "distortion", type: "number", default: "0.4", text: "Force des plis, de 0 à 1." },
      { prop: "grain", type: "number", default: "0.12", text: "Grain fin, de 0 à 1 ; le tramage contre les bandes est toujours là." },
      { prop: "seed / animate / maxDpr", type: "number / boolean / number", default: "1 / true / 2", text: "La répartition, l'animation, la densité maximale." },
      CLASS,
    ],
  },
  {
    slug: "mesh-gradient-css",
    section: "degrades",
    sub: "an-arriere-plans",
    title: "Dégradé maillé CSS",
    titleEn: "CSS mesh gradient",
    lead: "Le même maillage en CSS pur, immobile : une couche radiale par couleur sur la première. Sans script ni canvas, rendu côté serveur ; pour les cartes, vignettes et pages qui doivent rester calmes.",
    leadEn: "The same mesh in pure CSS, still: one radial layer per colour over the first. No script, no canvas, server-rendered; for cards, thumbnails and quiet pages.",
    origin: ORIGIN,
    usage: `import { MeshGradientCss, meshGradientCss } from "@/components/dahomey/lumieres/mesh-gradient-css"

<MeshGradientCss className="h-64 rounded-2xl" colors={["var(--primary)", "var(--brand-2)", "var(--background)"]} />

// ou la valeur seule : style={{ background: meshGradientCss(["#c4521a", "#6f60e6"]) }}`,
    a11y: [DECOR.replace("aucun événement de pointeur", "le contenu passé en enfant garde sa sémantique"), "Aucune animation : rien à couper sous mouvement réduit.", "Les variables du thème fonctionnent : le maillage suit le thème clair ou sombre."],
    api: [
      COLORS,
      { prop: "points / seed", type: "{ x, y }[] / number", text: "La place des couleurs, ou la graine de leur répartition." },
      { prop: "spread", type: "number", default: "62", text: "La portée de chaque couleur, en pourcentage du cadre." },
      { prop: "soften", type: "boolean", default: "false", text: "Adoucit les bords des nappes par un flou (une couche GPU)." },
      { prop: "children", type: "ReactNode", text: "Contenu posé sur le maillage." },
      CLASS,
    ],
  },
  {
    slug: "gradient-presets",
    section: "degrades",
    sub: "an-fonds-motifs",
    title: "Bibliothèque de dégradés",
    titleEn: "Gradient library",
    lead: "Des dégradés calmes, calculés en OKLCH et rangés par ambiance : aube, latérite et terre cuite, indigo et nuit, lagune, papier et ivoire, subtils pour l'interface, et les dix thèmes Dahomey, en clair et en sombre. Palettes serrées, une seule masse de couleur, interpolation OKLab. Des jetons par nom et la boîte à outils : CSS, Tailwind, JSX, JSON, palettes harmonieuses, extraction.",
    leadEn: "Calm gradients computed in OKLCH and sorted by mood: dawn, laterite and terracotta, indigo and night, lagoon, paper and ivory, subtle ones for interfaces, and the ten Dahomey themes, light and dark. Tight palettes, one mass of colour, OKLab interpolation. Tokens by name and the toolkit: CSS, Tailwind, JSX, JSON, harmonious palettes, extraction.",
    origin: ORIGIN,
    usage: `import { presetStyle, presetTailwind, themeGradientCss } from "@/components/dahomey/lumieres/gradient-presets"
import { gradientCss, harmonious, gradientFromColors } from "@/components/dahomey/lumieres/gradient-core"

<div style={presetStyle("laterite-nuit")} />
<div className={presetTailwind("eau-calme")} />
<div style={{ background: themeGradientCss("mesh") }} />   // suit le thème

const g = gradientFromColors(harmonious("triadic", 4, 42), "linear", { angle: 120 })
gradientCss(g) // "linear-gradient(120deg, …)"`,
    a11y: [
      "Chaque préréglage dit si le texte posé dessus doit être sombre ou clair (ink), d'après sa luminance moyenne.",
      "Les sorties CSS ajoutent une couleur unie avant le dégradé, pour les navigateurs anciens.",
      "Interpolation en OKLab (in oklab) ; pour les navigateurs anciens, une version sRGB avec des milieux recalculés en OKLab : jamais de milieu gris ou boueux.",
      "L'import JSON n'accepte que des couleurs simples (hex, var(), fonctions de couleur numériques) : rien d'injectable.",
    ],
    api: [
      { prop: "GRADIENT_PRESETS / MOODS", type: "GradientPreset[]", text: "slug, name { fr, en }, mood, tone (light | dark), gradient, ink ; les ambiances et leurs noms." },
      { prop: "presetCss / presetStyle / presetTailwind", type: "(slug) => string | object", text: "Un préréglage en valeur CSS, en objet style ou en classes Tailwind." },
      { prop: "themeGradientCss", type: "(kind, angle?) => string", text: "Un dégradé fait des variables du thème : il change avec le thème." },
      { prop: "gradientCss / gradientTailwind / gradientJsx", type: "(gradient) => string", text: "Les sorties d'un dégradé quelconque." },
      { prop: "gradientToJson / parseGradientJson", type: "(gradient, name?) / (text)", text: "Export et import JSON vérifiés." },
      { prop: "harmonious / extractPalette", type: "(rule, count, seed) / (rgba, k)", text: "Couleurs selon une règle de teinte ; couleurs principales d'une image." },
    ],
  },
  {
    slug: "gradient-gallery",
    section: "degrades",
    sub: "an-fonds-motifs",
    title: "Galerie de dégradés",
    titleEn: "Gradient gallery",
    lead: "La bibliothèque en vignettes : un filtre par ambiance, et sous chaque dégradé deux boutons qui copient son CSS ou ses classes Tailwind en un clic. Avec onPick, chaque vignette ouvre le dégradé dans votre éditeur.",
    leadEn: "The library as swatches: a filter by mood, and under each gradient two buttons that copy its CSS or its Tailwind classes in one click. With onPick, each swatch opens the gradient in your editor.",
    origin: ORIGIN,
    usage: `import { GradientGallery } from "@/components/dahomey/lumieres/gradient-gallery"

<GradientGallery locale="fr" onPick={(preset) => setGradient(preset.gradient)} />`,
    a11y: [
      "Le filtre est un radiogroup : une seule tabulation, flèches, Début et Fin.",
      "Chaque bouton de copie a un nom complet (« Copier le CSS de « Braise » ») ; la copie est annoncée (aria-live).",
      "Avec onPick, les vignettes sont des boutons nommés, aria-pressed sur le dégradé choisi.",
    ],
    api: [
      { prop: "presets", type: "GradientPreset[]", default: "GRADIENT_PRESETS", text: "Les dégradés affichés." },
      { prop: "onPick / selected", type: "(preset) => void / string", text: "Choisir un dégradé ; le slug marqué comme choisi." },
      { prop: "filters", type: "boolean", default: "true", text: "Affiche la barre de filtre." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "gradient-text",
    section: "degrades",
    sub: "an-texte",
    title: "Texte en dégradé",
    titleEn: "Gradient text",
    lead: "Un mot ou un titre peint d'un dégradé, immobile ou animé : les couleurs glissent lentement d'un bout à l'autre. Couleurs du thème par défaut.",
    leadEn: "A word or a heading painted with a gradient, still or animated: the colours glide slowly from end to end. Theme colours by default.",
    origin: ORIGIN,
    usage: `import { GradientText } from "@/components/dahomey/lumieres/gradient-text"

<h1>Des sites qui <GradientText animate>respirent</GradientText></h1>`,
    a11y: [
      "Le texte reste du vrai texte, sélectionnable ; son nom accessible est le texte lui-même.",
      "En mode couleurs forcées, il reprend la couleur de texte du système.",
      PAUSE,
    ],
    api: [
      COLORS,
      { prop: "angle", type: "number", default: "90", text: "La direction du dégradé, en degrés." },
      { prop: "animate / duration", type: "boolean / number", default: "false / 6", text: "Les couleurs glissent ; durée d'un passage en secondes." },
      { prop: "as", type: "\"span\" | \"h1\" | \"h2\" | \"h3\" | \"p\" | \"strong\" | \"em\"", default: "\"span\"", text: "L'élément rendu." },
      CLASS,
    ],
  },
  {
    slug: "gradient-border",
    section: "degrades",
    sub: "blocs-cadres",
    title: "Bordure en dégradé",
    titleEn: "Gradient border",
    lead: "Un cadre fin en dégradé autour de n'importe quel contenu, à n'importe quel arrondi. Il peut tourner lentement, ou n'allumer qu'un arc qui fait le tour.",
    leadEn: "A thin gradient frame around any content, at any radius. It can turn slowly, or light only an arc that travels round.",
    origin: ORIGIN,
    usage: `import { GradientBorder } from "@/components/dahomey/lumieres/gradient-border"

<GradientBorder radius={20} width={1.5} animate arc>
  <div className="p-6">Offre Studio</div>
</GradientBorder>`,
    a11y: [
      "La bordure est décorative ; le contenu garde sa propre sémantique.",
      "La rotation est une transformation (fluide, sur le GPU). " + PAUSE,
      "En mode couleurs forcées, une bordure système remplace le dégradé.",
    ],
    api: [
      COLORS,
      { prop: "width / radius", type: "number", default: "1 / 16", text: "Épaisseur et arrondi extérieur, en px ; l'intérieur suit." },
      { prop: "animate / duration", type: "boolean / number", default: "false / 8", text: "Le dégradé tourne ; durée d'un tour en secondes." },
      { prop: "arc", type: "boolean", default: "false", text: "Seul un arc de couleur est allumé." },
      { prop: "innerClassName", type: "string", text: "Classes de la surface intérieure (fond de carte par défaut)." },
      CLASS,
    ],
  },
  {
    slug: "gradient-button",
    section: "degrades",
    sub: "blocs-boutons",
    title: "Bouton en dégradé",
    titleEn: "Gradient button",
    lead: "Un bouton sobre : la couleur primaire du thème qui glisse vers un ton plus clair d'elle-même, une arête claire en haut, le remplissage qui se déplace un peu au survol. Plein, contour en dégradé ou teinté.",
    leadEn: "A sober button: the theme's primary drifting towards a lighter step of itself, a light top edge, the fill moving a little on hover. Filled, gradient outline or soft.",
    origin: ORIGIN,
    usage: `import { GradientButton } from "@/components/dahomey/lumieres/gradient-button"

<GradientButton size="lg">Commencer</GradientButton>
<GradientButton variant="outline" href="/tarifs">Voir les tarifs</GradientButton>`,
    a11y: [
      "Un vrai bouton (type=\"button\" par défaut), ou un lien avec href.",
      "Anneau de focus visible au clavier ; état désactivé (disabled ou aria-disabled).",
      "Pas d'ombre colorée ; le glissement du survol est coupé sous mouvement réduit.",
    ],
    api: [
      { prop: "variant", type: "\"fill\" | \"outline\" | \"soft\"", default: "\"fill\"", text: "Plein, contour en dégradé, ou teinte légère." },
      { prop: "size", type: "\"sm\" | \"md\" | \"lg\"", default: "\"md\"", text: "La taille." },
      { prop: "href", type: "string", text: "Rend un lien au lieu d'un bouton." },
      { prop: "…props", type: "button | a", text: "Tous les attributs d'un bouton ou d'un lien." },
      CLASS,
    ],
  },
  {
    slug: "gradient-badge",
    section: "degrades",
    sub: "r-badges",
    title: "Badge en dégradé",
    titleEn: "Gradient badge",
    lead: "Une petite étiquette pour « Nouveau », « Bêta » ou un nom d'offre : un aplat calme, une teinte légère ou un filet en dégradé, avec un point en option.",
    leadEn: "A small label for “New”, “Beta” or a plan name: a calm fill, a faint tint or a gradient hairline, with an optional dot.",
    origin: ORIGIN,
    usage: `import { GradientBadge } from "@/components/dahomey/lumieres/gradient-badge"

<GradientBadge dot>Nouveau</GradientBadge>
<GradientBadge variant="fill">Studio</GradientBadge>`,
    a11y: ["Du texte : son libellé est lu tel quel ; le point est aria-hidden.", "Aucune animation.", "En mode couleurs forcées, une bordure système le délimite."],
    api: [
      { prop: "variant", type: "\"fill\" | \"soft\" | \"outline\"", default: "\"soft\"", text: "Aplat, teinte légère ou filet en dégradé." },
      { prop: "dot", type: "boolean", default: "false", text: "Un point en dégradé avant le libellé (soft et outline)." },
      { prop: "…props", type: "span", text: "Les attributs d'un span." },
      CLASS,
    ],
  },
  {
    slug: "gradient-backdrop",
    section: "degrades",
    sub: "an-arriere-plans",
    title: "Fonds de section en dégradé",
    titleEn: "Gradient section backgrounds",
    lead: "Neuf fonds prêts pour une section de page : aube, horizon, lagune, halo, voile, grille, plis, maille et nocturne. Faits des seules variables du thème : ils changent avec lui, en clair comme en sombre. Fondu bas et grain en option.",
    leadEn: "Nine ready backgrounds for a page section: dawn, horizon, lagoon, halo, veil, grid, folds, mesh and nocturne. Made only of the theme's variables, so they change with it, light or dark. Optional bottom fade and grain.",
    origin: ORIGIN,
    usage: `import { GradientSection, GradientBackdrop } from "@/components/dahomey/lumieres/gradient-backdrop"

<GradientSection variant="lagune" fade>
  <h2>Tout votre travail, au même endroit</h2>
</GradientSection>

// ou seulement le fond, dans un parent relative isolate :
<GradientBackdrop variant="halo" grain={0.15} />`,
    a11y: [
      "Le fond est décoratif (aria-hidden) ; GradientSection rend une vraie section.",
      "Le fond nocturne pose ses propres couleurs de texte, lisibles quel que soit le thème de la page.",
      "Aucune animation, aucun script : rendu côté serveur.",
    ],
    api: [
      { prop: "variant", type: "\"aube\" | \"horizon\" | \"lagune\" | \"halo\" | \"voile\" | \"grille\" | \"plis\" | \"maille\" | \"nocturne\"", default: "\"aube\"", text: "Le fond." },
      { prop: "grain", type: "number", default: "0", text: "Grain par-dessus, de 0 à 1." },
      { prop: "fade", type: "boolean", default: "false", text: "Le bas se fond dans la page." },
      { prop: "as / innerClassName", type: "string", default: "\"section\"", text: "GradientSection : l'élément rendu, les classes du contenu." },
      CLASS,
    ],
  },
  {
    slug: "gradient-hero",
    section: "degrades",
    sub: "blocs-heros",
    title: "Héros en dégradé",
    titleEn: "Gradient hero",
    lead: "Un héros de landing sur un maillage animé (ou l'un des neuf fonds) : un voile qui garde le texte lisible, le titre avec une partie peinte, l'accroche et les actions.",
    leadEn: "A landing hero on an animated mesh (or one of the nine backgrounds): a veil that keeps the text readable, the title with a painted part, the lead and the actions.",
    origin: ORIGIN,
    usage: `import { GradientHero } from "@/components/dahomey/lumieres/gradient-hero"
import { GradientButton } from "@/components/dahomey/lumieres/gradient-button"

<GradientHero
  eyebrow="Nouveau · Studio"
  title="Des pages qui ont de la lumière"
  highlight="de la lumière"
  lead="Des fonds vivants, sobres, à votre thème."
  actions={<GradientButton size="lg">Commencer</GradientButton>}
/>`,
    a11y: [
      "Le titre est un vrai titre (h1 par défaut, level=2 pour h2) ; la partie peinte reste du texte.",
      "Le fond est décoratif ; un voile à la couleur de la page garde le contraste du texte.",
      "Le maillage s'arrête hors de l'écran, dans un onglet caché et sous mouvement réduit.",
    ],
    api: [
      { prop: "title / highlight", type: "string", text: "Le titre, et la partie peinte du dégradé." },
      { prop: "eyebrow / lead / actions / children", type: "ReactNode", text: "La ligne au-dessus, l'accroche, les actions, ce qui suit." },
      { prop: "backdrop", type: "\"mesh\" | BackdropVariant", default: "\"mesh\"", text: "Le maillage animé ou l'un des neuf fonds." },
      { prop: "colors / grain", type: "string[] / number", default: "thème / 0.08", text: "Les couleurs du maillage, le grain." },
      { prop: "align / level", type: "\"center\" | \"start\" / 1 | 2", default: "\"center\" / 1", text: "L'alignement, le niveau du titre." },
      CLASS,
    ],
  },
  {
    slug: "grain-overlay",
    section: "degrades",
    sub: "an-fonds-motifs",
    title: "Grain de pellicule",
    titleEn: "Film grain overlay",
    lead: "Une couche de grain sur un dégradé, une photo ou un aplat : une tuile de bruit SVG, sans image ni canvas. Trois finesses, cinq modes de fusion, un scintillement de pellicule en option.",
    leadEn: "A layer of grain over a gradient, a photo or a flat colour: an SVG noise tile, no image, no canvas. Three sizes, five blend modes, an optional film flicker.",
    origin: ORIGIN,
    usage: `import { GrainOverlay } from "@/components/dahomey/lumieres/grain-overlay"

<div className="relative isolate">
  …
  <GrainOverlay opacity={0.2} size="fine" blend="overlay" />
</div>`,
    a11y: [DECOR, "Le scintillement saute d'une image à l'autre (12 par seconde) ; " + PAUSE.charAt(0).toLowerCase() + PAUSE.slice(1), "Le grain ne baisse pas le contraste du texte : posez-le sous le contenu, pas dessus."],
    api: [
      { prop: "opacity", type: "number", default: "0.18", text: "La force du grain, de 0 à 1." },
      { prop: "size", type: "\"fine\" | \"medium\" | \"coarse\"", default: "\"fine\"", text: "La finesse." },
      { prop: "blend", type: "\"overlay\" | \"soft-light\" | \"multiply\" | \"screen\" | \"normal\"", default: "\"overlay\"", text: "Le mode de fusion." },
      { prop: "animate", type: "boolean", default: "false", text: "Le scintillement de pellicule." },
      CLASS,
    ],
  },
];

export const DEGRADE_COUNT = DEGRADE_ITEMS.length;

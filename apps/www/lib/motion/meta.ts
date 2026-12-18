/*
 * The animations library: every motion item, its family, its files and its page content.
 * One source for the registry (scripts/motion-sync.mjs writes registry-motion.json from it),
 * the /animations catalogue, the item pages, the sidebar count and the sitemap.
 * Pure data: Node reads this file directly, so no imports and no path aliases.
 */

export const MOTION_FAMILIES = ["apparitions", "texte", "nombres", "defilement", "survol", "transitions", "chargement", "ia"] as const;
export type MotionFamily = (typeof MOTION_FAMILIES)[number];

export const MOTION_FAMILY_LABELS: Record<MotionFamily, string> = {
  apparitions: "Apparitions",
  texte: "Texte",
  nombres: "Nombres",
  defilement: "Défilement",
  survol: "Survol et curseur",
  transitions: "Transitions",
  chargement: "Chargement",
  ia: "IA",
};

export type MotionProp = { prop: string; type: string; default?: string; text: string };

export type MotionItem = {
  /** Registry name, page slug and demo file name. */
  slug: string;
  /** French title shown on the site. */
  title: string;
  /** Registry title, in English. */
  registryTitle: string;
  /** Catalogue family; the foundations (tokens, hooks) have none. */
  family: MotionFamily | null;
  /** One line for the catalogue card, in French. */
  summary: string;
  /** Page lead, in French. */
  lead: string;
  /** Registry description, in English. */
  description: string;
  /** Files under registry/dahomey/ui/motion/. */
  files: string[];
  /** Other motion items it needs (registry dependencies). */
  needs: string[];
  /** Third-party origin, shown on the page when the code is adapted from an MIT project. */
  origin?: string;
  tags: string[];
  api: MotionProp[];
  a11y: string[];
};

const TOKENS = "motion-tokens";
const IN_VIEW = "use-in-view";

export const MOTION_ITEMS: MotionItem[] = [
  // Foundations
  {
    slug: TOKENS,
    title: "Jetons de mouvement",
    registryTitle: "Motion tokens",
    family: null,
    summary: "Durées, courbes et ressorts communs à toutes les animations.",
    lead: "Le vocabulaire commun à toutes les animations de Dahomey : durées, courbes d'accélération, ressorts, distances et cascade. Une interface entière bouge alors comme si une seule équipe l'avait faite.",
    description:
      "Dahomey's motion vocabulary, shared by every animation: durations (instant to reveal), cubic-bezier curves (arrive, return, sweep, exit) with their CSS equivalents, springs (pop, settle, follow, magnet), travel distances and a staggered-cascade helper. Pure data, usable on the server and the client.",
    files: ["motion-tokens.ts"],
    needs: [],
    origin: "Courbes et ressorts adaptés des jetons d'Iconimate (MIT, © 2026 Muhammad Ammar).",
    tags: ["motion", "tokens", "easing", "duration", "spring", "design tokens"],
    api: [
      { prop: "DURATION", type: "{ instant, fast, state, base, page, slow, reveal }", text: "Durées en secondes, de 0,12 à 0,8." },
      { prop: "EASE", type: "{ arrive, return, sweep, exit }", text: "Courbes cubic-bezier pour Motion." },
      { prop: "CSS_EASE", type: "{ arrive, return, sweep, exit }", text: "Les mêmes courbes en CSS." },
      { prop: "SPRING", type: "{ pop, settle, follow, magnet }", text: "Ressorts : sélection, arrivée, suivi du pointeur, aimant." },
      { prop: "staged(index, step?, max?)", type: "number", text: "Délai d'un élément dans une cascade, plafonné." },
    ],
    a11y: ["Des données seulement : chaque composant qui les utilise respecte le mouvement réduit."],
  },
  {
    slug: IN_VIEW,
    title: "Visibilité à l'écran",
    registryTitle: "useInView",
    family: null,
    summary: "Le hook qui dit si un élément a été vu, ou s'il est visible.",
    lead: "Deux informations sur un élément : a-t-il déjà été vu (pour jouer une entrée une seule fois) et est-il visible maintenant (pour mettre en pause une boucle hors de l'écran). Plus un hook qui suit le réglage « réduire les animations » du système.",
    description:
      "useInView(ref, { threshold, rootMargin }) returns { seen, visible }: seen once for one-time entrances, visible now to pause loops off screen. Without IntersectionObserver both are true. usePrefersReducedMotion() follows the system setting live, false on the server.",
    files: ["use-in-view.ts"],
    needs: [],
    tags: ["hook", "intersection observer", "in view", "reduced motion", "viewport"],
    api: [
      { prop: "ref", type: "RefObject<Element>", text: "L'élément observé." },
      { prop: "threshold", type: "number", default: "0.2", text: "Part de l'élément visible, de 0 à 1." },
      { prop: "rootMargin", type: "string", default: '"0px"', text: "Agrandit ou réduit la fenêtre, comme en CSS." },
    ],
    a11y: ["Sans IntersectionObserver, tout est considéré comme visible : aucun contenu ne reste caché.", "usePrefersReducedMotion suit le réglage du système en direct."],
  },

  // Apparitions
  {
    slug: "reveal",
    title: "Apparition",
    registryTitle: "Reveal",
    family: "apparitions",
    summary: "Le contenu arrive en fondu et glisse en entrant dans l'écran.",
    lead: "Le contenu arrive quand il entre dans l'écran : il apparaît en fondu et parcourt une courte distance, du bas, du haut ou du côté. Une seule fois par défaut.",
    description:
      "Content that arrives as it enters the viewport: it fades in and travels a short distance (up, down, left, right or none), optionally lifting a light blur. Plays once by default, or every time with `repeat`. Still under prefers-reduced-motion.",
    files: ["reveal.tsx"],
    needs: [TOKENS, IN_VIEW],
    tags: ["reveal", "scroll", "fade", "entrance", "in view", "appear"],
    api: [
      { prop: "direction", type: '"up" | "down" | "left" | "right" | "none"', default: '"up"', text: "D'où vient le contenu." },
      { prop: "distance", type: "number", default: "14", text: "Distance parcourue, en pixels." },
      { prop: "delay", type: "number", default: "0", text: "Délai, en secondes." },
      { prop: "duration", type: "number", default: "0.8", text: "Durée, en secondes." },
      { prop: "repeat", type: "boolean", default: "false", text: "Rejoue à chaque retour dans l'écran." },
      { prop: "blur", type: "boolean", default: "false", text: "Lève aussi un léger flou." },
    ],
    a11y: ["En mouvement réduit, le contenu est simplement là.", "Rien n'est retiré de l'arbre d'accessibilité pendant l'animation."],
  },
  {
    slug: "stagger",
    title: "Cascade",
    registryTitle: "Stagger",
    family: "apparitions",
    summary: "Les éléments d'un groupe arrivent l'un après l'autre.",
    lead: "Un groupe dont les éléments arrivent l'un après l'autre quand il entre dans l'écran : listes, grilles de cartes, menus. Chaque enfant se range dans un StaggerItem.",
    description:
      "A group whose items arrive one after the other when it enters the viewport: lists, card grids, menus. Wrap each child in StaggerItem; render as div, ul or ol. Everything is there at once under prefers-reduced-motion.",
    files: ["stagger.tsx"],
    needs: [TOKENS, IN_VIEW],
    tags: ["stagger", "cascade", "list", "grid", "entrance", "sequence"],
    api: [
      { prop: "step", type: "number", default: "0.06", text: "Secondes entre deux éléments." },
      { prop: "delay", type: "number", default: "0", text: "Délai avant le premier élément." },
      { prop: "as", type: '"div" | "ul" | "ol"', default: '"div"', text: "Élément rendu ; StaggerItem accepte as=\"li\"." },
      { prop: "threshold", type: "number", default: "0.15", text: "Part du groupe visible avant de jouer." },
    ],
    a11y: ["La structure de liste est conservée (ul, ol, li).", "En mouvement réduit, tous les éléments sont là d'emblée."],
  },
  {
    slug: "blur-fade",
    title: "Mise au point",
    registryTitle: "Blur fade",
    family: "apparitions",
    summary: "Le contenu part flou et transparent, puis devient net.",
    lead: "Le contenu fait sa mise au point : il part flou, transparent et légèrement décalé, puis devient net à sa place. Donnez un délai à chaque élément pour une cascade.",
    description:
      "Content that comes into focus: it starts blurred, transparent and slightly off, then sharpens into place when it enters the viewport. Per-item delay for cascades, four directions. Adapted from Magic UI's BlurFade (MIT). Still under prefers-reduced-motion.",
    files: ["blur-fade.tsx"],
    needs: [TOKENS],
    origin: "Adapté de BlurFade de Magic UI (MIT, © Magic UI).",
    tags: ["blur", "fade", "focus", "entrance", "magic ui"],
    api: [
      { prop: "delay", type: "number", default: "0", text: "Délai en secondes." },
      { prop: "duration", type: "number", default: "0.6", text: "Durée en secondes." },
      { prop: "direction", type: '"up" | "down" | "left" | "right"', default: '"up"', text: "D'où vient le contenu." },
      { prop: "offset", type: "number", default: "8", text: "Décalage de départ, en pixels." },
      { prop: "blur", type: "string", default: '"8px"', text: "Flou de départ." },
      { prop: "inView", type: "boolean", default: "true", text: "Attend que l'élément entre dans l'écran." },
    ],
    a11y: ["En mouvement réduit, le contenu est simplement là."],
  },
  {
    slug: "reveal-title",
    title: "Titre révélé",
    registryTitle: "Reveal title",
    family: "apparitions",
    summary: "Les lignes d'un titre montent hors d'un masque, l'une après l'autre.",
    lead: "Un titre dont les lignes montent hors d'un masque, l'une après l'autre, quand il entre dans l'écran. Donnez une chaîne (coupée après chaque phrase) ou une ligne par élément.",
    description:
      "A heading whose lines rise out of a mask one after the other as it enters the viewport. Takes one string (cut after each sentence) or one string per line; renders a real h1–h3 or p. Read whole by screen readers; still under prefers-reduced-motion.",
    files: ["reveal-title.tsx"],
    needs: [TOKENS, IN_VIEW],
    tags: ["title", "heading", "mask", "lines", "reveal", "typography"],
    api: [
      { prop: "lines", type: "string | string[]", text: "Le titre, ou une chaîne par ligne." },
      { prop: "as", type: '"h1" | "h2" | "h3" | "p"', default: '"h2"', text: "Niveau du titre." },
      { prop: "step", type: "number", default: "0.1", text: "Secondes entre deux lignes." },
      { prop: "delay", type: "number", default: "0.1", text: "Délai avant la première ligne." },
    ],
    a11y: ["Un vrai titre, lu d'un seul tenant.", "En mouvement réduit, les lignes sont simplement là."],
  },
  {
    slug: "animated-list",
    title: "Liste animée",
    registryTitle: "Animated list",
    family: "apparitions",
    summary: "Les éléments arrivent un par un, en haut, et poussent les autres.",
    lead: "Une liste dont les éléments arrivent un par un, le plus récent en haut, les autres se poussant avec un ressort : notifications, activité, événements en direct. Elle attend d'être à l'écran.",
    description:
      "A list whose items arrive one by one, newest on top, the others making room with a spring: notifications, activity, live events. Caps the visible items, pauses off screen, keeps list semantics. Adapted from Magic UI's AnimatedList (MIT). All items at once under prefers-reduced-motion.",
    files: ["animated-list.tsx"],
    needs: [TOKENS, IN_VIEW],
    origin: "Adapté d'AnimatedList de Magic UI (MIT, © Magic UI).",
    tags: ["list", "notifications", "feed", "activity", "spring", "magic ui"],
    api: [
      { prop: "children", type: "ReactNode", text: "Les éléments, dans l'ordre d'arrivée, chacun avec une key stable." },
      { prop: "interval", type: "number", default: "1400", text: "Millisecondes entre deux arrivées." },
      { prop: "max", type: "number", text: "Nombre d'éléments affichés au plus." },
      { prop: "label", type: "string", text: "Nom accessible de la liste." },
    ],
    a11y: ["Une vraie liste (ul, li).", "En pause hors de l'écran ; en mouvement réduit, tous les éléments sont là."],
  },

  // Texte
  {
    slug: "text-effect",
    title: "Texte animé",
    registryTitle: "Text effect",
    family: "texte",
    summary: "Le texte s'écrit par lettre, mot ou ligne, en cinq styles.",
    lead: "Un texte qui s'écrit morceau par morceau : par lettre, par mot ou par ligne, en fondu, flou, montée, glissé ou zoom. La sortie se joue en sens inverse.",
    description:
      "Text that writes itself in, piece by piece: by character, word or line, with fade, blur, rise, slide or scale presets, and an exit cascade when `trigger` turns false. Adapted from motion-primitives' TextEffect (MIT). Screen readers get the whole text; still under prefers-reduced-motion.",
    files: ["text-effect.tsx"],
    needs: [TOKENS],
    origin: "Adapté de TextEffect de motion-primitives (MIT, © 2024 ibelick).",
    tags: ["text", "typography", "split", "words", "letters", "entrance", "motion-primitives"],
    api: [
      { prop: "children", type: "string", text: "Le texte." },
      { prop: "per", type: '"char" | "word" | "line"', default: '"word"', text: "Ce qui s'anime séparément." },
      { prop: "preset", type: '"fade" | "blur" | "rise" | "slide" | "scale"', default: '"rise"', text: "Le style d'entrée." },
      { prop: "as", type: '"p" | "span" | "h1" | "h2" | "h3" | "div"', default: '"p"', text: "Élément rendu." },
      { prop: "delay", type: "number", default: "0", text: "Délai avant le premier morceau." },
      { prop: "speed", type: "number", default: "1", text: "Multiplie le rythme de la cascade." },
      { prop: "trigger", type: "boolean", default: "true", text: "Affiche, ou masque avec une cascade de sortie." },
    ],
    a11y: ["Le texte entier est lu d'un seul tenant ; les morceaux animés sont masqués des lecteurs d'écran.", "En mouvement réduit, le texte est simplement là."],
  },
  {
    slug: "decode-text",
    title: "Texte décodé",
    registryTitle: "Decode text",
    family: "texte",
    summary: "Des signes aléatoires se fixent en vrais caractères, de gauche à droite.",
    lead: "Un texte qui se décode, façon terminal : des signes aléatoires se fixent en vrais caractères, de gauche à droite, quand il entre dans l'écran. En chasse fixe, la ligne ne bouge jamais.",
    description:
      "Text that decodes itself, terminal style: noise settles into the real characters from left to right as it enters the viewport, optionally again on hover. Monospaced so the line never moves; spaces and punctuation stay put. Screen readers get the text; shown as is under prefers-reduced-motion.",
    files: ["decode-text.tsx"],
    needs: [IN_VIEW],
    tags: ["text", "scramble", "decode", "terminal", "mono", "glitch"],
    api: [
      { prop: "text", type: "string", text: "Le texte final." },
      { prop: "duration", type: "number", default: "1100", text: "Durée du décodage, en millisecondes." },
      { prop: "frame", type: "number", default: "45", text: "Millisecondes entre deux images de bruit." },
      { prop: "charset", type: "string", text: "Caractères du bruit." },
      { prop: "replayOnHover", type: "boolean", default: "false", text: "Décode à nouveau au survol." },
    ],
    a11y: ["Le texte réel est lu ; le bruit est masqué des lecteurs d'écran.", "En mouvement réduit, le texte est affiché tel quel."],
  },
  {
    slug: "typed-eyebrow",
    title: "Surtitre tapé",
    registryTitle: "Typed eyebrow",
    family: "texte",
    summary: "Un losange, un texte tapé au curseur bloc, des points qui défilent.",
    lead: "Un surtitre de section qui se tape tout seul : un petit losange, le texte frappé avec un curseur bloc, puis une règle pointillée qui défile. Plusieurs phrases tournent en boucle, en pause hors de l'écran.",
    description:
      "A section eyebrow that types itself: a small diamond, the text typed in with a block caret, then a dotted rule whose light marches. Several phrases loop (type, hold, erase, gap), paused off screen; the timing is a pure function of time. Screen readers get the first phrase; still under prefers-reduced-motion.",
    files: ["typed-eyebrow.tsx"],
    needs: [IN_VIEW],
    tags: ["eyebrow", "typewriter", "caret", "label", "section", "loop"],
    api: [
      { prop: "phrases", type: "string[]", text: "Une phrase se tape une fois ; plusieurs tournent en boucle." },
      { prop: "timing", type: "{ type, hold, erase, gap }", text: "Rythme, en millisecondes." },
      { prop: "dots", type: "boolean", default: "true", text: "Affiche la règle pointillée." },
    ],
    a11y: ["La première phrase est lue ; la frappe est masquée des lecteurs d'écran.", "En pause hors de l'écran ; immobile en mouvement réduit."],
  },

  // Nombres
  {
    slug: "odometer",
    title: "Compteur à rouleaux",
    registryTitle: "Odometer",
    family: "nombres",
    summary: "Chaque chiffre est un rouleau qui tourne jusqu'à sa valeur.",
    lead: "Un nombre sur rouleaux : chaque chiffre est une colonne qui tourne jusqu'à sa valeur quand le nombre entre dans l'écran, puis à chaque changement. Séparateurs de la langue, décimales, préfixe et suffixe.",
    description:
      "A number on rollers: each digit is a column that rolls to its value when the number enters the viewport, and again whenever it changes. Locale grouping (fr-FR by default), decimals, prefix and suffix; columns keyed from the right so a growing number never reshuffles. Screen readers get the formatted value; still under prefers-reduced-motion.",
    files: ["odometer.tsx", "format-number.ts"],
    needs: [IN_VIEW],
    tags: ["number", "counter", "odometer", "digits", "statistics", "kpi"],
    api: [
      { prop: "value", type: "number", text: "La valeur." },
      { prop: "locale", type: "string", default: '"fr-FR"', text: "Langue des séparateurs." },
      { prop: "decimals", type: "number", text: "Nombre de décimales fixe." },
      { prop: "prefix / suffix", type: "string", text: "Texte avant ou après le nombre." },
      { prop: "duration", type: "number", default: "1.1", text: "Durée d'un rouleau, en secondes." },
      { prop: "step", type: "number", default: "0.06", text: "Décalage entre deux colonnes." },
    ],
    a11y: ["La valeur formatée est lue ; les rouleaux sont masqués des lecteurs d'écran.", "En mouvement réduit, le nombre est affiché sans rouler."],
  },
  {
    slug: "animated-number",
    title: "Nombre animé",
    registryTitle: "Animated number",
    family: "nombres",
    summary: "Le nombre glisse de l'ancienne valeur à la nouvelle.",
    lead: "Un nombre qui voyage jusqu'à sa valeur au lieu de sauter : il compte en entrant dans l'écran, puis glisse de l'ancienne valeur à la nouvelle. Chiffres tabulaires : la largeur ne bouge pas.",
    description:
      "A number that travels to its value instead of jumping: it counts up when it enters the viewport, then glides from the old value to the new one whenever it changes, keeping the same decimals throughout, in tabular figures. Locale formatting, prefix and suffix. Screen readers get the final value; shown at once under prefers-reduced-motion.",
    files: ["animated-number.tsx", "format-number.ts"],
    needs: [TOKENS, IN_VIEW],
    tags: ["number", "counter", "count up", "tween", "price", "statistics"],
    api: [
      { prop: "value", type: "number", text: "La valeur." },
      { prop: "from", type: "number", default: "0", text: "Point de départ du premier compte." },
      { prop: "duration", type: "number", default: "0.9", text: "Durée du trajet, en secondes." },
      { prop: "locale, decimals, prefix, suffix", type: "NumberFormat", text: "Mise en forme, comme le compteur à rouleaux." },
    ],
    a11y: ["Seule la valeur finale est lue, pas chaque étape.", "En mouvement réduit, la valeur est affichée d'un coup."],
  },

  // Défilement
  {
    slug: "scroll-progress",
    title: "Progression de lecture",
    registryTitle: "Scroll progress",
    family: "defilement",
    summary: "Un filet qui se remplit, ou une règle graduée avec le pourcentage.",
    lead: "Où en est le lecteur dans une page ou un panneau : un filet qui se remplit en haut, ou une règle graduée sur le côté dont les traits s'allument, le pourcentage en regard.",
    description:
      "How far the reader is through a page or a scrolling panel: a hairline that fills across the top, or a graduated ruler on the side whose ticks light up with the percentage riding along. Page or container; exposed as a progressbar. Follows the scroll without easing under prefers-reduced-motion.",
    files: ["scroll-progress.tsx"],
    needs: [TOKENS],
    tags: ["scroll", "progress", "reading", "ruler", "bar", "article"],
    api: [
      { prop: "variant", type: '"bar" | "ruler"', default: '"bar"', text: "Filet en haut, ou règle graduée." },
      { prop: "container", type: "RefObject<HTMLElement>", text: "L'élément qui défile ; la page par défaut." },
      { prop: "side", type: '"left" | "right"', default: '"right"', text: "Côté de la règle." },
      { prop: "ticks", type: "number", default: "41", text: "Nombre de graduations." },
      { prop: "height", type: "number", default: "180", text: "Hauteur de la règle, en pixels." },
      { prop: "label", type: "string", default: "« Progression de la lecture »", text: "Nom accessible." },
    ],
    a11y: ["Une barre de progression (progressbar) avec sa valeur en pourcentage.", "En mouvement réduit, elle suit le défilement sans lissage."],
  },
  {
    slug: "marquee",
    title: "Défilé continu",
    registryTitle: "Marquee",
    family: "defilement",
    summary: "Une bande sans fin qui ralentit jusqu'à l'arrêt au survol.",
    lead: "Une bande sans fin : logos, témoignages, étiquettes. Elle défile à vitesse constante, ralentit jusqu'à l'arrêt sous le pointeur ou le focus, puis repart. Horizontale ou verticale, dans les deux sens.",
    description:
      "An endless strip for logos, testimonials or tags: constant speed in pixels per second, eases to a stop under the pointer or focus and picks up again, rests off screen. Horizontal or vertical, either way, optional faded ends; fills any width with as many copies as needed. Loop copies are hidden from assistive tech; still and hand-scrollable under prefers-reduced-motion.",
    files: ["marquee.tsx"],
    needs: [IN_VIEW],
    tags: ["marquee", "ticker", "logos", "carousel", "loop", "infinite"],
    api: [
      { prop: "speed", type: "number", default: "40", text: "Pixels par seconde." },
      { prop: "reverse", type: "boolean", default: "false", text: "Défile dans l'autre sens." },
      { prop: "vertical", type: "boolean", default: "false", text: "Défile de haut en bas." },
      { prop: "pauseOnHover", type: "boolean", default: "true", text: "Ralentit jusqu'à l'arrêt au survol et au focus." },
      { prop: "fade", type: "boolean", default: "true", text: "Estompe les deux extrémités." },
      { prop: "gap", type: "number", default: "16", text: "Espace entre les éléments, en pixels." },
      { prop: "label", type: "string", text: "Nom accessible de la bande." },
    ],
    a11y: ["Les copies qui bouclent la bande sont masquées et inertes : chaque élément n'est lu et atteint qu'une fois.", "S'arrête sous le focus clavier ; immobile et défilable à la main en mouvement réduit."],
  },

  // Survol et curseur
  {
    slug: "magnetic",
    title: "Aimant",
    registryTitle: "Magnetic",
    family: "survol",
    summary: "L'élément est attiré par le pointeur, puis revient avec un ressort.",
    lead: "L'élément est attiré par le pointeur quand il s'approche, puis revient en place avec un ressort quand il s'éloigne : boutons, icônes, avatars. Le contenu enveloppé dans MagneticInner va un peu plus loin, pour la profondeur.",
    description:
      "Pulls its child toward the pointer as it comes near, then springs back when it leaves: buttons, icons, avatars. A field around the element starts the pull without changing the layout; content wrapped in MagneticInner travels further, for depth. Mouse only: touch, keyboard and prefers-reduced-motion keep the element still.",
    files: ["magnetic.tsx"],
    needs: [TOKENS],
    tags: ["magnetic", "hover", "pointer", "button", "spring", "cursor"],
    api: [
      { prop: "strength", type: "number", default: "0.35", text: "Part du décalage du pointeur suivie, de 0 à 1." },
      { prop: "depth", type: "number", default: "0.15", text: "Attraction en plus pour MagneticInner." },
      { prop: "field", type: "number", default: "24", text: "Distance autour de l'élément où l'attraction commence." },
      { prop: "max", type: "number", default: "14", text: "Déplacement maximal, en pixels." },
    ],
    a11y: ["Seulement à la souris : clavier, tactile et mouvement réduit gardent l'élément immobile.", "Ne modifie ni la mise en page ni la zone de clic de l'enfant."],
  },
  {
    slug: "custom-cursor",
    title: "Curseur personnalisé",
    registryTitle: "Custom cursor",
    family: "survol",
    summary: "Un point et un anneau qui s'ouvre sur les liens et affiche un mot.",
    lead: "Un curseur en deux parties : un point posé sur le pointeur et un anneau qui le suit avec un ressort. Sur les liens et les boutons l'anneau s'ouvre ; sur un élément data-cursor=\"Voir\" il devient une pastille avec ce mot ; sur les champs de texte il laisse la place au curseur texte.",
    description:
      "A two-part cursor: a dot on the pointer and a ring that follows with a spring. The ring opens over links and buttons, becomes a pill with a word over `data-cursor=\"…\"` elements, steps aside for the caret over text fields and shrinks on press. Page-wide or scoped to one element; rendered in a portal. Mouse only: touch, pen, keyboard and prefers-reduced-motion keep the system cursor.",
    files: ["custom-cursor.tsx"],
    needs: [TOKENS],
    tags: ["cursor", "pointer", "hover", "ring", "follow", "portfolio"],
    api: [
      { prop: "scope", type: "RefObject<HTMLElement>", text: "L'élément où vit le curseur ; toute la page par défaut." },
      { prop: "size", type: "number", default: "30", text: "Diamètre de l'anneau au repos." },
      { prop: "data-cursor", type: "attribut", text: "Sur n'importe quel élément : le mot affiché dans la pastille." },
    ],
    a11y: [
      "Seulement à la souris et si le mouvement est autorisé : sinon le curseur du système reste.",
      "Les champs de texte gardent leur curseur texte.",
      "Purement décoratif (aria-hidden) ; le focus clavier n'est pas touché.",
    ],
  },

  // Transitions
  {
    slug: "route-transition",
    title: "Transition de page",
    registryTitle: "Route transition",
    family: "transitions",
    summary: "View Transitions entre deux pages, avec repli Motion.",
    lead: "Anime le passage d'une page à l'autre. Les navigations lancées par TransitionLink passent par l'API View Transitions du navigateur : l'ancienne page part pendant que la nouvelle arrive, sans saut de mise en page. Sans cette API, la même entrée est dessinée avec Motion.",
    description:
      "Animates the change from one page to the next. Navigations started by TransitionLink or useRouteTransition go through the View Transitions API (the old page leaves while the new one arrives, no layout jump); browsers without it get the same entrance drawn with Motion. Three variants: fade, rise, slide. Put it in a layout around children with routeKey={usePathname()}. The page simply changes under prefers-reduced-motion.",
    files: ["route-transition.tsx"],
    needs: [TOKENS],
    tags: ["route", "page", "transition", "view transitions", "navigation", "next.js"],
    api: [
      { prop: "routeKey", type: "string", text: "La page affichée, en général usePathname()." },
      { prop: "variant", type: '"fade" | "rise" | "slide"', default: '"rise"', text: "Le style du passage." },
      { prop: "TransitionLink", type: "composant", text: "Un Link de Next.js dont la navigation joue la transition." },
      { prop: "useRouteTransition()", type: "(update) => void", text: "Lance n'importe quel changement de page comme une transition." },
    ],
    a11y: ["Les clics modifiés (nouvel onglet…) gardent leur comportement.", "En mouvement réduit, la page change sans animation, View Transitions comprises."],
  },
  {
    slug: "active-marker",
    title: "Marqueur glissant",
    registryTitle: "Active marker",
    family: "transitions",
    summary: "Un seul marqueur glisse d'un élément à l'autre (layoutId).",
    lead: "Un marqueur qui glisse d'un élément à l'autre : navigation, onglets, filtres, menus. Un seul élément partagé (layoutId de Motion) passe de l'élément actif au suivant au lieu de disparaître et réapparaître ; il prévisualise aussi l'élément survolé ou focalisé.",
    description:
      "A marker that glides between items (navigation, tabs, filters, menus): one shared element (Motion layoutId) moves from the current item to the next with a spring instead of disappearing and reappearing; with `follow` it previews the item under the pointer or keyboard focus, then returns. Jumps under prefers-reduced-motion.",
    files: ["active-marker.tsx"],
    needs: [TOKENS],
    tags: ["shared layout", "layoutId", "tabs", "navigation", "indicator", "highlight"],
    api: [
      { prop: "value", type: "string", text: "La valeur de l'élément actif." },
      { prop: "follow", type: "boolean", default: "true", text: "Suit aussi le pointeur et le focus clavier." },
      { prop: "ActiveMarkerItem", type: "composant", text: "Un élément : un lien ou un bouton comme unique enfant, avec sa value." },
      { prop: "markerClassName", type: "string", text: "Classes du marqueur (couleur, rayon)." },
    ],
    a11y: ["Le marqueur est décoratif ; l'état actif se dit avec aria-current ou aria-selected sur l'élément.", "Le focus clavier visible déplace aussi le marqueur.", "En mouvement réduit, le marqueur saute."],
  },

  // Chargement
  {
    slug: "skeleton",
    title: "Squelette",
    registryTitle: "Skeleton",
    family: "chargement",
    summary: "Des blocs qui respirent en vague, puis le contenu qui les remplace.",
    lead: "Des blocs d'attente qui respirent pendant le chargement ; avec leur index, la respiration passe sur eux comme une vague. SkeletonSwap remplace ensuite le squelette par le contenu, qui monte en fondu.",
    description:
      "Placeholder blocks that breathe while content loads; given their index, the pulse runs across a group as a wave. Plain tint, no shimmer gradient. SkeletonText draws paragraph lines; SkeletonSwap fades the skeleton out and the content in, marking the region aria-busy meanwhile. Still under prefers-reduced-motion.",
    files: ["skeleton.tsx"],
    needs: [TOKENS],
    tags: ["skeleton", "loading", "placeholder", "shimmer", "pulse", "suspense"],
    api: [
      { prop: "index", type: "number", default: "0", text: "Position dans le groupe : décale la respiration." },
      { prop: "SkeletonText lines", type: "number", default: "3", text: "Lignes de texte en attente." },
      { prop: "SkeletonSwap loading", type: "boolean", text: "Vrai pendant le chargement." },
      { prop: "SkeletonSwap fallback", type: "ReactNode", text: "Le squelette à afficher." },
    ],
    a11y: ["Les blocs sont masqués des lecteurs d'écran ; la zone porte aria-busy et un statut pendant le chargement.", "Immobiles en mouvement réduit."],
  },
  {
    slug: "progress-steps",
    title: "Étapes en cours",
    registryTitle: "Progress steps",
    family: "chargement",
    summary: "Les étapes d'un travail apparaissent, la rosette marque chaque fin.",
    lead: "Raconte une attente : les étapes du travail apparaissent l'une après l'autre, l'étape en cours tourne, une étape finie reçoit la rosette. La dernière étape attend que le travail soit vraiment fini.",
    description:
      "Narrates a wait: the steps of the work appear one after the other, the step at work shows a small spinner, a finished step earns the rosette. The last step holds until `done`, so the sequence never finishes before the work. Each change is announced politely; no animation under prefers-reduced-motion.",
    files: ["progress-steps.tsx"],
    needs: [TOKENS],
    tags: ["progress", "steps", "loading", "wait", "narration", "checklist"],
    api: [
      { prop: "steps", type: "string[]", text: "Ce que fait le travail, dans l'ordre." },
      { prop: "done", type: "boolean", default: "false", text: "Vrai quand le travail est fini." },
      { prop: "interval", type: "number", default: "1100", text: "Durée minimale de chaque étape, en millisecondes." },
      { prop: "doneLabel", type: "string", text: "Ligne affichée une fois tout fini." },
    ],
    a11y: ["Chaque étape est annoncée poliment (role=status).", "En mouvement réduit, les étapes changent sans animation."],
  },

  // IA
  {
    slug: "streaming-text",
    title: "Texte en flux",
    registryTitle: "Streaming text",
    family: "ia",
    summary: "Les mots arrivent un à un, aux couleurs du thème, puis se posent.",
    lead: "Un texte qui arrive mot à mot, comme une réponse d'IA : chaque mot apparaît aux couleurs du thème, puis se pose dans la couleur du texte ; un point suit la tête du flux. Quand le texte grandit, le flux continue au lieu de recommencer.",
    description:
      "Text arriving word by word, as from a model: each word fades in wearing the theme colour, then settles into the text colour; a dot rides the head of the stream. Words are scheduled against the start time so the pace never drifts, and a growing `text` continues the stream instead of restarting it. Screen readers get the text once complete; shown at once under prefers-reduced-motion.",
    files: ["streaming-text.tsx"],
    needs: [TOKENS],
    tags: ["ai", "streaming", "chat", "llm", "words", "typing"],
    api: [
      { prop: "text", type: "string", text: "Le texte reçu jusqu'ici." },
      { prop: "pace", type: "number", default: "70", text: "Millisecondes entre deux mots." },
      { prop: "delay", type: "number", default: "0", text: "Délai avant le premier mot." },
      { prop: "caret", type: "boolean", default: "true", text: "Affiche le point en tête du flux." },
      { prop: "onComplete", type: "() => void", text: "Appelé quand tous les mots sont affichés." },
    ],
    a11y: ["Le texte est annoncé une fois complet, pas mot par mot.", "En mouvement réduit, le texte est affiché d'un coup."],
  },
  {
    slug: "thinking-indicator",
    title: "Indicateur de réflexion",
    registryTitle: "Thinking indicator",
    family: "ia",
    summary: "Une forme qui respire et des mots qui se relaient.",
    lead: "Dit qu'un assistant est au travail : une forme douce qui respire et tourne, et des mots qui se relaient, une lumière parcourant leurs lettres.",
    description:
      "Says that an assistant is at work: a soft blob that breathes and turns (a morph between generated shapes), and words that take turns, a light running through their letters. A status announcing the first word; still under prefers-reduced-motion.",
    files: ["thinking-indicator.tsx"],
    needs: [TOKENS],
    tags: ["ai", "thinking", "loading", "assistant", "status", "agent"],
    api: [
      { prop: "words", type: "string[]", text: "Ce qui se passe, à tour de rôle." },
      { prop: "interval", type: "number", default: "2600", text: "Millisecondes par mot." },
      { prop: "shape", type: "boolean", default: "true", text: "Affiche la forme avant les mots." },
    ],
    a11y: ["Un statut (role=status) qui annonce le premier mot, sans répéter chaque changement.", "Immobile en mouvement réduit."],
  },
];

/** The animations shown in the catalogue (the foundations have pages but no card). */
export const MOTION_ANIMATIONS = MOTION_ITEMS.filter((i) => i.family !== null);
export const MOTION_FOUNDATIONS = MOTION_ITEMS.filter((i) => i.family === null);
export const MOTION_COUNT = MOTION_ANIMATIONS.length;

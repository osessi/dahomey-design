/*
 * The animated icon family (« Icônes animées »): one entry per registry item of
 * registry-animated-icons.json, with its French copy, its API and its keyboard notes.
 * items.test.ts checks this list against the registry file and the icon files.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type AnimatedIconSection = "socle" | "dessinees" | "gestes";

export const ANIMATED_ICON_SECTIONS: { id: AnimatedIconSection; label: string; text: string }[] = [
  { id: "socle", label: "Le socle", text: "Le cadre, le hook et le choix d'icône par mots-clés." },
  { id: "dessinees", label: "Icônes dessinées", text: "Une partie du dessin bouge : le battant de la cloche, le rabat de l'enveloppe, la porte de la maison." },
  { id: "gestes", label: "Icônes à geste", text: "Le pictogramme Phosphor entier fait un geste qui dit ce que fait l'objet : le téléphone sonne, le livre sort du rayon." },
];

/** One icon of the family: its Phosphor name, its component and what its gesture says. */
export type IconEntry = {
  /** Phosphor's kebab-case name, also the file name. */
  name: string;
  component: string;
  section: "dessinees" | "gestes";
  /** French name of the object. */
  title: string;
  /** The gesture, in one French sentence. */
  gesture: string;
};

export const ICON_ENTRIES: IconEntry[] = [
  { name: "bell", component: "BellIcon", section: "dessinees", title: "Cloche", gesture: "La cloche se balance depuis sa couronne et le battant suit, comme un double pendule." },
  { name: "envelope", component: "EnvelopeIcon", section: "dessinees", title: "Enveloppe", gesture: "Le rabat se soulève sur sa charnière et se replie ; le trait garde son épaisseur." },
  { name: "house", component: "HouseIcon", section: "dessinees", title: "Maison", gesture: "Le toit se redresse pendant que la porte s'ouvre, puis tout revient au même temps." },
  { name: "gear", component: "GearIcon", section: "dessinees", title: "Engrenage", gesture: "Un tour complet, vite puis freiné, qui finit sur un petit cran." },
  { name: "globe", component: "GlobeIcon", section: "dessinees", title: "Globe", gesture: "Le méridien s'affine jusqu'au trait puis s'élargit : un demi-tour de la sphère." },
  { name: "magnifying-glass", component: "MagnifyingGlassIcon", section: "dessinees", title: "Loupe", gesture: "La loupe décrit une petite boucle, comme une main qui cherche sur la page." },
  { name: "users-three", component: "UsersThreeIcon", section: "dessinees", title: "Équipe", gesture: "Chaque tête s'incline à son tour sur son cou, de gauche à droite." },
  { name: "kanban", component: "KanbanIcon", section: "dessinees", title: "Kanban", gesture: "La colonne courte grandit jusqu'à sa voisine puis revient : une carte a avancé." },
  { name: "database", component: "DatabaseIcon", section: "dessinees", title: "Base de données", gesture: "Les deux couches basses tombent et se posent tour à tour, comme un nouvel enregistrement." },
  { name: "broadcast", component: "BroadcastIcon", section: "dessinees", title: "Diffusion", gesture: "Les deux anneaux d'ondes s'élargissent l'un après l'autre ; le point ne bouge pas." },
  { name: "chart-line-up", component: "ChartLineUpIcon", section: "dessinees", title: "Courbe en hausse", gesture: "La courbe perd de la hauteur puis remonte à son sommet, la flèche à son bout." },
  { name: "credit-card", component: "CreditCardIcon", section: "dessinees", title: "Carte bancaire", gesture: "La carte passe dans un lecteur et revient, les chiffres en léger retard." },
  { name: "sidebar-simple", component: "SidebarSimpleIcon", section: "dessinees", title: "Barre latérale", gesture: "Le séparateur glisse vers le bord et le panneau s'efface : il montre ce que fera le clic." },
  { name: "phone", component: "PhoneIcon", section: "gestes", title: "Téléphone", gesture: "Le combiné tremble sur son centre, de moins en moins fort, comme une sonnerie." },
  { name: "chat-text", component: "ChatTextIcon", section: "gestes", title: "Message", gesture: "La bulle part vers le haut à droite et revient : un message s'en va." },
  { name: "chats-circle", component: "ChatsCircleIcon", section: "gestes", title: "Conversation", gesture: "Les bulles se lèvent et penchent vers le lecteur : une réponse arrive." },
  { name: "envelope-simple", component: "EnvelopeSimpleIcon", section: "gestes", title: "Lettre", gesture: "La lettre s'envole vers le haut à droite et rentre." },
  { name: "calendar-blank", component: "CalendarBlankIcon", section: "gestes", title: "Calendrier", gesture: "La page se soulève depuis sa reliure et retombe." },
  { name: "calendar-check", component: "CalendarCheckIcon", section: "gestes", title: "Rendez-vous confirmé", gesture: "Le calendrier fait un petit saut, comme sous un tampon." },
  { name: "clock-counter-clockwise", component: "ClockCounterClockwiseIcon", section: "gestes", title: "Historique", gesture: "L'horloge recule d'un cran et revient." },
  { name: "books", component: "BooksIcon", section: "gestes", title: "Livres", gesture: "La rangée bascule depuis son pied et se repose sur l'étagère." },
  { name: "plugs", component: "PlugsIcon", section: "gestes", title: "Intégration", gesture: "Les deux prises se poussent l'une dans l'autre puis se relâchent." },
  { name: "target", component: "TargetIcon", section: "gestes", title: "Cible", gesture: "La cible encaisse l'impact par le bas à gauche et se stabilise." },
  { name: "strategy", component: "StrategyIcon", section: "gestes", title: "Stratégie", gesture: "Le tableau penche, comme si l'on y traçait le schéma de jeu." },
  { name: "handshake", component: "HandshakeIcon", section: "gestes", title: "Poignée de main", gesture: "Les mains montent et descendent deux fois, de moins en moins." },
  { name: "cursor-click", component: "CursorClickIcon", section: "gestes", title: "Clic", gesture: "Le pointeur s'enfonce dans la page et remonte." },
];

export type AnimatedIconItem = {
  slug: string;
  section: AnimatedIconSection;
  title: string;
  lead: string;
  /** What gets installed besides the item's own files. */
  installs: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
  /** The icon this item ships, for the icon items. */
  icon?: IconEntry;
};

export const iconSlug = (name: string) => `animated-icon-${name}`;

const ICON_A11Y = [
  "Le dessin est décoratif (aria-hidden) : le nom de l'action reste porté par le bouton ou le lien qui contient l'icône.",
  "Le geste se joue au survol et au focus clavier, une seule fois, puis l'icône revient au repos. Jamais de boucle.",
  "Sous prefers-reduced-motion, l'icône reste immobile, même au survol.",
  "Sur écran tactile, où le survol n'existe pas, le parent peut jouer le geste par la ref (start) au toucher.",
];

const ICON_API: ItemProp[] = [
  { prop: "size", type: "number", default: "20", text: "La largeur et la hauteur, en px. Le trait suit la taille." },
  { prop: "trigger", type: "\"hover\" | \"manual\"", default: "\"hover\"", text: "« manual » laisse le parent jouer le geste avec useIconTrigger ou la ref." },
  { prop: "ref", type: "AnimatedIconHandle", text: "start() joue le geste une fois, stop() ramène l'icône au repos." },
  { prop: "className / style", type: "string / CSSProperties", text: "La couleur vient de currentColor : une classe text-* suffit." },
];

function iconItem(e: IconEntry): AnimatedIconItem {
  const file = `@/components/dahomey/animated-icon/${e.name}`;
  const sidebar = e.name === "sidebar-simple";
  return {
    slug: iconSlug(e.name),
    section: e.section,
    title: e.title,
    lead: `${e.gesture} Joué une fois au survol ou au focus, immobile si l'on réduit les animations.`,
    installs: e.section === "gestes" ? "motion, @phosphor-icons/react, et le socle animated-icon" : "motion, et le socle animated-icon",
    usage: `import { ${e.component} } from "${file}"

<${e.component} size={20}${sidebar ? ` intent="collapse"` : ""} className="text-muted-foreground" />`,
    a11y: ICON_A11Y,
    api: sidebar ? [...ICON_API, { prop: "intent", type: "\"collapse\" | \"expand\"", default: "\"collapse\"", text: "Le sens du geste : il annonce ce que fera le clic." }] : ICON_API,
    icon: e,
  };
}

export const ANIMATED_ICON_ITEMS: AnimatedIconItem[] = [
  {
    slug: "animated-icon",
    section: "socle",
    title: "Socle des icônes animées",
    lead: "Le cadre commun à toutes les icônes de la famille : la grille Phosphor de 256 unités et son trait de 16, le hook useIconMotion (survol, focus, une seule lecture, mouvement réduit), la fabrique gestureIcon pour animer n'importe quel pictogramme, et useIconTrigger pour qu'un bouton joue l'icône qu'il contient.",
    installs: "motion, et les jetons motion-tokens",
    usage: `import { useIconTrigger } from "@/components/dahomey/animated-icon/animated-icon"
import { BellIcon } from "@/components/dahomey/animated-icon/bell"

function NotificationsButton() {
  const { iconRef, triggerProps } = useIconTrigger()
  return (
    <button {...triggerProps}>
      <BellIcon ref={iconRef} trigger="manual" size={18} />
      Notifications
    </button>
  )
}`,
    a11y: [
      "useIconTrigger branche le survol et le focus du parent : au clavier, la tabulation sur le bouton joue le geste.",
      "Chaque icône rend un SVG aria-hidden et focusable=false : elle n'ajoute ni nom ni arrêt de tabulation.",
      "useIconMotion lit prefers-reduced-motion : rien ne bouge quand il est actif, même quand le parent appelle start().",
      "Un geste ne boucle jamais et finit là où il a commencé : l'icône au repos est exactement le pictogramme statique.",
    ],
    api: [
      { prop: "useIconMotion()", type: "IconMotionController", text: "controls, start, stop, motionAllowed et bind (à étaler sur l'élément déclencheur)." },
      { prop: "useIconTrigger()", type: "{ iconRef, triggerProps }", text: "Pour jouer l'icône depuis son parent : triggerProps sur le parent, iconRef et trigger=\"manual\" sur l'icône." },
      { prop: "AnimatedGlyph", type: "composant", text: "Le cadre SVG 256 × 256 d'une icône dessinée : overflow, filled, size, trigger." },
      { prop: "gestureIcon(Glyph, gesture, name)", type: "fonction", text: "Anime en bloc un pictogramme qui accepte size (Phosphor, ou ton propre logo). gesture : keyframes, duration, origin." },
      { prop: "at(x, y)", type: "fonction", text: "Une origine de transformation en coordonnées de la grille 256." },
    ],
  },
  {
    slug: "icon-by-keyword",
    section: "socle",
    title: "Icône par mots-clés",
    lead: "Choisit l'icône d'une ligne d'après ses mots : « Relances de paiement automatiques » reçoit un reçu, « Export CSV » une flèche de sortie. Français et anglais, accents ignorés, règles remplaçables, et une liste entière choisie d'un coup pour éviter huit fois la même icône.",
    installs: "@phosphor-icons/react",
    usage: `import { iconsForList } from "@/components/dahomey/animated-icon/icon-by-keyword"

const features = ["Signature électronique", "Relances automatiques", "Export CSV"]
const icons = iconsForList(features)

<ul>
  {features.map((f, i) => {
    const Icon = icons[i]
    return <li key={f}><Icon size={18} /> {f}</li>
  })}
</ul>`,
    a11y: [
      "La fonction ne rend rien : elle renvoie des composants Phosphor, à marquer aria-hidden à côté de leur texte.",
      "Le texte de la ligne reste l'information ; l'icône ne fait que l'illustrer, et une ligne non reconnue reçoit un sceau neutre.",
      "Les icônes par défaut viennent de la version serveur de Phosphor : la fonction marche dans un composant serveur comme client.",
    ],
    api: [
      { prop: "iconsForList(lines, options?)", type: "I[]", text: "Une icône par ligne, choisies ensemble : les lignes les moins pourvues choisissent d'abord, sans reprendre une icône déjà prise." },
      { prop: "iconForText(text, options?)", type: "I", text: "L'icône d'une ligne seule." },
      { prop: "options.rules", type: "KeywordRule<I>[]", default: "DEFAULT_KEYWORD_RULES", text: "Tes sujets, du plus précis au plus général. I peut être une icône animée de la famille." },
      { prop: "options.fallback", type: "I", default: "SealCheck", text: "L'icône d'une ligne qu'aucune règle ne reconnaît." },
      { prop: "matchingRules(text, rules)", type: "KeywordRule<I>[]", text: "Toutes les règles qu'un texte déclenche, dans l'ordre." },
    ],
  },
  ...ICON_ENTRIES.filter((e) => e.section === "dessinees").map(iconItem),
  ...ICON_ENTRIES.filter((e) => e.section === "gestes").map(iconItem),
];

export const ANIMATED_ICON_COUNT = ANIMATED_ICON_ITEMS.length;
/** The icons themselves, without the two base items. */
export const ICON_COUNT = ICON_ENTRIES.length;

export const animatedIconHref = (slug: string) => `/icones-animees/${slug}`;

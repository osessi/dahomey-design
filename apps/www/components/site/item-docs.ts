/*
 * Page content of each registry item, in French: lead, variants, accessibility
 * notes and props. Sections without content are not rendered.
 */

export type ItemVariant = { name: string; text: string; /** Page of the variant, when it has its own. */ href?: string };
export type ItemProp = { prop: string; type: string; default?: string; text: string };

export type ItemDoc = {
  lead: string;
  /** Technologies shown under the lead, besides React 19 and Tailwind v4. */
  stack?: string[];
  variants?: ItemVariant[];
  a11y?: string[];
  api?: ItemProp[];
};

const ORB_STATE_TEXT: Record<string, string> = {
  sleeping: "en veille : yeux mi-clos, respiration lente",
  listening: "à l'écoute : regard ouvert, attentif",
  thinking: "en réflexion : le regard cherche, la lumière tourne",
  consulting: "en consultation : il interroge le Fa",
  acting: "en action : il exécute une tâche",
  confirming: "en confirmation : un clin d'œil satisfait",
  speaking: "en train de parler : la lumière suit la voix",
};

const ORB_API: ItemProp[] = [
  { prop: "size", type: "number", default: "96", text: "Largeur et hauteur en pixels CSS." },
  { prop: "eyes", type: '"almond" | "soft" | "pills"', default: '"soft"', text: "Style des yeux." },
  { prop: "followPointer", type: "boolean", default: "true", text: "Les yeux suivent le pointeur, puis reviennent au centre." },
  { prop: "onClick", type: "(event) => void", text: "Fait de l'orbe un bouton ; un clic lui donne un regard joyeux." },
  { prop: "label", type: "string", text: "Nom accessible ; sinon masquez l'orbe avec aria-hidden." },
];

const ORB_A11Y = [
  "Version de secours en SVG fixe sans WebGL2 ou en mouvements réduits, sans erreur.",
  "Avec onClick, l'orbe devient un vrai bouton, atteignable au clavier.",
  "Le rendu s'arrête quand l'orbe sort de l'écran ou ne bouge plus.",
];

function orbState(state: string): ItemDoc {
  return {
    lead: `L'orbe Ifa figé sur un état, ${ORB_STATE_TEXT[state]}. Un raccourci du composant Orb, pour les interfaces qui n'ont besoin que de cet état.`,
    stack: ["three.js", "WebGL2"],
    a11y: ORB_A11Y,
    api: ORB_API,
  };
}

export const ITEM_DOCS: Record<string, ItemDoc> = {
  button: {
    lead: "Déclenche une action. Huit variantes, quatre tailles, chargement animé par un signe du Fa, raccourcis clavier et noms compatibles shadcn.",
    stack: ["Base UI"],
    variants: [
      { name: "primary", text: "L'action principale, pleine couleur du thème." },
      { name: "secondary", text: "Deuxième couleur de la marque (brand-2)." },
      { name: "tonal", text: "Teinte légère de la couleur primaire." },
      { name: "silver", text: "Liseré argenté dont le reflet tourne : pour les accents premium." },
      { name: "soft", text: "Remplissage discret, pour les actions secondaires." },
      { name: "link", text: "Lien souligné au survol." },
      { name: "icon", text: "Carré, à toutes les tailles, pour une icône seule." },
      { name: "destructive", text: "Action irréversible, en rouge atténué." },
    ],
    a11y: [
      "Anneau de focus net dans la couleur du thème, sans halo.",
      "loading pose aria-busy, bloque les clics et garde le focus clavier.",
      "shortcut annonce le raccourci (aria-keyshortcuts) ; les touches simples restent aux champs actifs.",
      "Un bouton masqué ou inerte ne se déclenche jamais par raccourci.",
      "Mouvements réduits respectés : pas d'effet d'appui ni de transition.",
    ],
    api: [
      { prop: "variant", type: '"primary" | "secondary" | "tonal" | "silver" | "soft" | "link" | "icon" | "destructive"', default: '"primary"', text: "Style du bouton. Accepte aussi default, ghost et outline de shadcn." },
      { prop: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', text: "Hauteur 24, 32, 40 ou 48 px. Aussi icon, icon-xs, icon-sm, icon-lg." },
      { prop: "loading", type: "boolean", default: "false", text: "Remplace le libellé par un Fa Loader, sans changer la largeur." },
      { prop: "loadingLabel", type: "string", default: '"Loading"', text: "Nom accessible du chargement." },
      { prop: "shortcut", type: "string", text: 'Touche ou combinaison qui clique le bouton : "Enter", "mod+k", "shift+?".' },
      { prop: "render", type: "ReactElement", text: "Rend le bouton sous un autre élément (Base UI), par exemple un lien." },
    ],
  },
  "fa-sign": {
    lead: "Dessine l'un des 256 signes du Fa, l'art divinatoire du Bénin : deux colonnes de quatre marques, simples ou doubles. SVG plat dans la couleur du texte ; changer de signe fait glisser les marques.",
    variants: [
      { name: "xs · sm · md · lg · xl", text: "Hauteurs prédéfinies de 14 à 72 px, ou n'importe quel nombre." },
    ],
    a11y: [
      "Décoratif par défaut ; label lui donne un nom et le rôle img.",
      "La transformation entre deux signes s'arrête en mouvements réduits.",
    ],
    api: [
      { prop: "sign", type: "FaSignMarks | number", text: "Les huit marques (1 ou 2), ou l'indice du signe de 0 à 255." },
      { prop: "size", type: '"xs" | "sm" | "md" | "lg" | "xl" | number', default: '"md"', text: "Taille du signe." },
      { prop: "color", type: "string", default: "currentColor", text: "N'importe quelle couleur CSS." },
      { prop: "label", type: "string", text: "Nom accessible." },
    ],
  },
  "fa-loader": {
    lead: "Un indicateur de chargement dessiné par un signe du Fa : ses huit marques s'allument tour à tour pendant que le signe se transforme, à travers les 256 signes.",
    variants: [{ name: "sm · md · lg", text: "20, 32 ou 48 px de haut." }],
    a11y: [
      "role=\"status\" avec un nom accessible, annoncé par les lecteurs d'écran.",
      "Signe immobile en mouvements réduits.",
    ],
    api: [
      { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', text: "Taille du loader." },
      { prop: "label", type: "string", default: '"Loading"', text: "Nom annoncé." },
      { prop: "sign", type: "FaSignMarks | number", text: "Premier signe affiché, le seul en mouvements réduits." },
      { prop: "color", type: "string", default: "var(--primary)", text: "N'importe quelle couleur CSS." },
    ],
  },
  "avatar-du": {
    lead: "Un avatar déterministe : une même graine, nom, e-mail ou identifiant, donne toujours le même signe du Fa, sur une teinte de l'une des trois couleurs du thème. Aucune image à stocker.",
    variants: [
      { name: "sm · md · lg · xl", text: "32, 40, 56 ou 80 px, carré arrondi." },
      { name: "initials", text: "Les initiales à la place du signe." },
    ],
    a11y: [
      "Nom accessible par défaut : la graine, ou alt.",
      "alt=\"\" le rend décoratif quand le nom est déjà écrit à côté.",
      "Contraste du signe vérifié sur les trois couleurs de chaque thème.",
    ],
    api: [
      { prop: "seed", type: "string", text: "N'importe quelle chaîne ; la même graine donne toujours le même avatar." },
      { prop: "size", type: '"sm" | "md" | "lg" | "xl"', default: '"md"', text: "Taille de l'avatar." },
      { prop: "alt", type: "string", default: "seed", text: "Nom accessible ; \"\" pour un avatar décoratif." },
      { prop: "initials", type: "boolean | string", text: "Affiche des initiales : true les déduit de la graine." },
    ],
  },
  orb: {
    lead: "L'orbe d'Ifa : une sphère de verre en WebGL, avec des yeux, qui exprime l'état d'un assistant IA. Sept états, trois styles d'yeux, couleurs du thème et version de secours en SVG.",
    stack: ["three.js", "WebGL2"],
    variants: Object.entries(ORB_STATE_TEXT).map(([name, text]) => ({ name, text: text[0].toUpperCase() + text.slice(1) + ".", href: `/docs/components/orb-${name}` })),
    a11y: ORB_A11Y,
    api: [
      { prop: "state", type: '"sleeping" | "listening" | "thinking" | "consulting" | "acting" | "confirming" | "speaking"', default: '"sleeping"', text: "Ce que fait l'assistant." },
      ...ORB_API,
    ],
  },
  "orb-sleeping": orbState("sleeping"),
  "orb-listening": orbState("listening"),
  "orb-thinking": orbState("thinking"),
  "orb-consulting": orbState("consulting"),
  "orb-acting": orbState("acting"),
  "orb-confirming": orbState("confirming"),
  "orb-speaking": orbState("speaking"),
  silver: {
    lead: "Le liseré argenté de Dahomey : un anneau de 1 px dont le reflet tourne vraiment autour de l'élément. Une classe, dahomey-silver, sur n'importe quel élément arrondi.",
    a11y: ["Purement décoratif, dessiné par ::after : le contenu et le focus ne changent pas.", "Immobile en mouvements réduits."],
    api: [
      { prop: "--dahomey-silver-hi", type: "<color>", text: "Teinte du reflet." },
      { prop: "--dahomey-silver-mid", type: "<color>", text: "Reflet secondaire." },
      { prop: "--dahomey-silver-lo", type: "<color>", text: "Teinte de fond de l'anneau." },
    ],
  },
  icon: {
    lead: "Un seul composant pour toute la bibliothèque d'icônes, dans tous les styles : contour, plein ou duotone, graisse, coins, trait, couleur du thème ou dégradé. Le style s'applique au rendu, à une icône ou à toute une zone.",
    variants: [
      { name: "Contour", text: "Le dessin d'origine, au trait, avec la graisse choisie." },
      { name: "Plein", text: "Le remplissage du jeu quand il en a un, sinon les formes fermées remplies et leurs détails évidés." },
      { name: "Duotone", text: "Une deuxième couche atténuée, en --brand-2 ou dans la couleur de secondaryColor." },
      { name: "Bibliothèque", text: "Toutes les icônes, à chercher et copier.", href: "/icons" },
    ],
    a11y: [
      "Décorative par défaut (aria-hidden) ; avec title, l'icône devient une image nommée.",
      "Les identifiants des dégradés et des masques sont uniques sur la page (useId).",
    ],
    api: [
      { prop: "icon", type: "IconData", text: "Le dessin, fourni par un élément @dahomey/icon-<jeu>-<nom>." },
      { prop: "name", type: "string", text: "Ou le nom d'une icône passée à registerIcons." },
      { prop: "variant", type: '"outline" | "filled" | "duotone"', default: '"outline"', text: "Style de dessin." },
      { prop: "weight", type: "number", default: "2", text: "Épaisseur du trait, de 1 à 2,5." },
      { prop: "corners", type: '"round" | "sharp"', default: '"round"', text: "Arrondis, ou vifs : extrémités carrées, angles en onglet et coins arrondis du dessin redressés." },
      { prop: "line", type: '"solid" | "dashed" | "dotted"', default: '"solid"', text: "Trait plein, en tirets ou en points." },
      { prop: "size", type: "number", default: "24", text: "Largeur et hauteur en pixels." },
      { prop: "color", type: '"currentColor" | "primary" | "brand-2" | "brand-3" | "#rrggbb"', default: '"currentColor"', text: "Couleur du trait : le texte, un jeton du thème ou un hexadécimal." },
      { prop: "secondaryColor", type: '"foreground" | "primary" | "brand-2" | "brand-3" | "#rrggbb"', default: '"brand-2"', text: "Couleur du fond du style duotone." },
      { prop: "gradient", type: "boolean", default: "false", text: "Dégradé de --primary vers --brand-2." },
      { prop: "title", type: "string", text: "Nom accessible." },
    ],
  },
  flag: {
    lead: "Les drapeaux en cinq formes : rectangle 4:3, carré, cercle, carré arrondi et une ondulation de tissu, en CSS, immobile si le système demande moins d'animations. Chaque drapeau est une donnée qui s'installe à part.",
    variants: [
      { name: "4:3 et 1:1", text: "Les dessins de flag-icons, ou le fichier libre recadré." },
      { name: "Cercle", text: "Le dessin de circle-flags quand il existe, sinon le carré découpé." },
      { name: "Arrondi", text: "Le carré aux coins arrondis." },
      { name: "Ondulé", text: "Des bandes du drapeau sur une vague qui court de la hampe au battant, plis ombrés." },
      { name: "Collection", text: "Tous les drapeaux, à chercher par nom ou code ISO.", href: "/drapeaux" },
    ],
    a11y: [
      "Image nommée par le nom du drapeau ; passe title, ou aria-hidden s'il est décoratif.",
      "L'ondulation s'arrête sous prefers-reduced-motion, sur une vague immobile.",
      "Les identifiants internes sont uniques sur la page (useId).",
    ],
    api: [
      { prop: "code", type: "string", text: "Le code d'un drapeau installé (@dahomey/flag-<code>), importé une fois." },
      { prop: "flag", type: "FlagData", text: "Ou le drapeau lui-même, exporté par son module." },
      { prop: "shape", type: '"rect" | "square" | "circle" | "rounded" | "wave"', default: '"rect"', text: "Forme." },
      { prop: "size", type: "number", default: "24", text: "Hauteur en pixels ; la largeur suit la forme." },
      { prop: "outline", type: "boolean", default: "true", text: "Un liseré discret, pour qu'un drapeau blanc reste visible sur blanc." },
      { prop: "strips", type: "number", default: "24", text: "Nombre de bandes de l'ondulation." },
      { prop: "title", type: "string", text: "Nom accessible ; le nom du drapeau par défaut." },
    ],
  },
  input: {
    lead: "Champ de texte sur une teinte translucide plutôt qu'une bordure : il se lit sur toutes les surfaces. 40 px de haut pour s'aligner sur les boutons.",
    stack: ["Base UI"],
    a11y: [
      "Anneau de focus net dans la couleur du thème.",
      "aria-invalid affiche un anneau rouge.",
      "Associé à Label par htmlFor.",
    ],
    api: [
      { prop: "type", type: "string", default: '"text"', text: "Tous les types HTML, sélecteur de fichier stylé compris." },
      { prop: "aria-invalid", type: "boolean", text: "Marque le champ en erreur." },
    ],
  },
  textarea: {
    lead: "Zone de texte sur plusieurs lignes, même surface que Input. Elle grandit avec son contenu à partir de trois lignes.",
    a11y: ["Anneau de focus net dans la couleur du thème.", "aria-invalid affiche un anneau rouge."],
    api: [{ prop: "rows", type: "number", text: "Hauteur de départ ; la zone grandit ensuite avec le texte." }],
  },
  label: {
    lead: "Libellé de formulaire. Il pointe vers un champ par htmlFor, ou entoure une case, un bouton radio ou un interrupteur : cliquer le texte bascule le contrôle.",
    a11y: ["Un contrôle désactivé atténue son libellé."],
    api: [{ prop: "htmlFor", type: "string", text: "Identifiant du champ associé." }],
  },
  checkbox: {
    lead: "Case à cocher dont la coche se trace, avec un état mixte dessiné par un tiret.",
    stack: ["Base UI"],
    a11y: ["Espace la bascule.", "Zone de clic invisible plus grande que la case.", "La coche apparaît sans tracé en mouvements réduits."],
    api: [
      { prop: "checked", type: "boolean", text: "État contrôlé." },
      { prop: "defaultChecked", type: "boolean", text: "État de départ." },
      { prop: "indeterminate", type: "boolean", text: "État mixte." },
      { prop: "onCheckedChange", type: "(checked) => void", text: "Appelé à chaque changement." },
    ],
  },
  "radio-group": {
    lead: "Un choix parmi plusieurs : les flèches déplacent la sélection, Tab quitte le groupe.",
    stack: ["Base UI"],
    a11y: ["Navigation aux flèches, un seul arrêt de tabulation.", "Le centre apparaît sans animation en mouvements réduits."],
    api: [
      { prop: "value", type: "string", text: "Valeur contrôlée." },
      { prop: "defaultValue", type: "string", text: "Valeur de départ." },
      { prop: "onValueChange", type: "(value) => void", text: "Appelé à chaque changement." },
    ],
  },
  switch: {
    lead: "Interrupteur marche / arrêt : le curseur glisse sur une courbe douce, la piste prend la couleur du thème.",
    stack: ["Base UI"],
    variants: [{ name: "md · sm", text: "36 × 20 ou 28 × 16 px." }],
    a11y: ["Espace et Entrée le basculent.", "Zone de clic invisible plus grande.", "Immobile en mouvements réduits."],
    api: [
      { prop: "size", type: '"md" | "sm"', default: '"md"', text: "Taille." },
      { prop: "checked", type: "boolean", text: "État contrôlé." },
      { prop: "onCheckedChange", type: "(checked) => void", text: "Appelé à chaque changement." },
    ],
  },
  select: {
    lead: "Menu de sélection : un déclencheur à la surface de Input, une liste qui s'ouvre depuis lui, des groupes et une coche sur l'élément choisi.",
    stack: ["Base UI"],
    a11y: [
      "Les flèches ouvrent et parcourent, taper un mot saute à l'élément.",
      "Entrée choisit, Échap ferme.",
      "Flèches de défilement pour les longues listes.",
    ],
    api: [
      { prop: "value", type: "string", text: "Valeur contrôlée." },
      { prop: "onValueChange", type: "(value) => void", text: "Appelé à chaque choix." },
    ],
  },
  tabs: {
    lead: "Des onglets dont la tuile active glisse vraiment d'un onglet à l'autre, mesurée sur les onglets eux-mêmes.",
    stack: ["Base UI"],
    variants: [
      { name: "default", text: "Un plateau et une tuile qui glisse." },
      { name: "line", text: "Onglets nus sur une barre dans la couleur primaire." },
    ],
    a11y: ["Les flèches déplacent et sélectionnent, Début et Fin sautent aux extrémités.", "La tuile est placée avant l'hydratation, jamais en retard.", "Pas de glissement en mouvements réduits."],
    api: [
      { prop: "defaultValue", type: "string | number", text: "Onglet ouvert au départ." },
      { prop: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', text: "Sens des onglets." },
      { prop: "variant (TabsList)", type: '"default" | "line"', default: '"default"', text: "Apparence de la liste." },
    ],
  },
  accordion: {
    lead: "Questions et réponses qui s'ouvrent sur place : la hauteur suit le contenu et le chevron tourne.",
    stack: ["Base UI"],
    a11y: ["Déclencheurs dans des titres, Entrée et Espace les basculent.", "Immobile en mouvements réduits."],
  },
  card: {
    lead: "Une surface plate, un cran au-dessus de la page, sans bordure ni ombre. En-tête, titre, action, contenu et pied.",
    variants: [
      { name: "default", text: "Espacements confortables." },
      { name: "sm", text: "Version compacte." },
    ],
    api: [{ prop: "size", type: '"default" | "sm"', default: '"default"', text: "Espacements." }],
  },
  badge: {
    lead: "Petites étiquettes d'état et de métadonnées, dont la variante argentée au reflet qui tourne.",
    stack: ["Base UI"],
    variants: [
      { name: "default", text: "Pleine couleur du thème." },
      { name: "secondary", text: "Surface neutre." },
      { name: "tonal", text: "Teinte de la couleur primaire." },
      { name: "silver", text: "Liseré argenté animé." },
      { name: "outline", text: "Liseré fin, pour les surfaces chargées." },
      { name: "destructive", text: "Erreur ou suppression." },
      { name: "ghost", text: "Sans fond." },
      { name: "link", text: "Lien." },
    ],
    a11y: ["Texte des variantes teintées mélangé vers le premier plan : lisible sur tous les thèmes."],
    api: [
      { prop: "variant", type: "string", default: '"default"', text: "Une des huit variantes." },
      { prop: "render", type: "ReactElement", text: "Rend le badge sous un lien ou un autre élément." },
    ],
  },
  avatar: {
    lead: "Un avatar rond qui affiche l'image une fois chargée, et des initiales sinon, sans image cassée.",
    stack: ["Base UI"],
    variants: [{ name: "sm · default · lg", text: "24, 32 ou 40 px." }],
    a11y: ["Texte alternatif sur l'image, initiales en secours."],
    api: [{ prop: "size", type: '"sm" | "default" | "lg"', default: '"default"', text: "Taille." }],
  },
  table: {
    lead: "Un tableau HTML stylé : en-têtes atténués, lignes séparées par un trait fin, chiffres tabulaires et défilement horizontal.",
    a11y: ["Vrai élément table : en-têtes et légende lus par les lecteurs d'écran."],
  },
  kbd: {
    lead: "Touches et raccourcis clavier en Geist Mono sur un petit capuchon.",
    a11y: ["Élément kbd natif."],
  },
  dialog: {
    lead: "Une fenêtre modale au-dessus de la page assombrie, pour les tâches et confirmations.",
    stack: ["Base UI"],
    a11y: [
      "Le focus entre dans la fenêtre et y reste.",
      "Échap et le bouton fermer la ferment, le focus revient au déclencheur.",
      "Ouverture et fermeture immédiates en mouvements réduits.",
    ],
  },
  tooltip: {
    lead: "Une courte étiquette à côté d'un contrôle, au survol et au focus clavier.",
    stack: ["Base UI"],
    a11y: ["Apparaît au focus clavier, disparaît avec Échap.", "Sans transition en mouvements réduits."],
  },
  toast: {
    lead: "Notifications empilées, avec l'API de Sonner utilisée par shadcn : toast(), toast.success(), toast.promise()…",
    stack: ["Base UI"],
    variants: [
      { name: "success · error · info · warning", text: "Une icône et un ton par type." },
      { name: "loading", text: "Avec le Fa Loader." },
    ],
    a11y: [
      "role=\"status\", ou role=\"alert\" pour les erreurs, dans une région annoncée.",
      "La fermeture automatique s'arrête au survol et au focus.",
      "Entrée et sortie immédiates en mouvements réduits.",
    ],
  },
  "bot-avatar": {
    lead: "La version légère des bots, en SVG, sans WebGL : une graine, le nom ou l'identifiant de l'agent, donne toujours le même visage. Il cligne des yeux, suit le pointeur et montre ce que fait l'agent. Pour des bots vivants en 3D, voir Bot 3D.",
    variants: [
      { name: "flat · line · duotone", text: "Plein, au trait ou en deux tons, aux couleurs du thème." },
      { name: "idle", text: "Au repos : il cligne des yeux et suit le pointeur du regard." },
      { name: "thinking", text: "En réflexion : le regard balaie, trois points s'animent." },
      { name: "speaking", text: "En train de parler : la bouche devient un égaliseur." },
      { name: "listening", text: "À l'écoute : des ondes arrivent, la tête s'incline." },
      { name: "parts", text: "10 têtes, 10 yeux dont les amandes d'Ifa, 10 bouches, 10 antennes, 9 oreilles, 10 accessoires." },
    ],
    a11y: [
      "Nom accessible par défaut : la graine, ou alt ; l'état s'y ajoute (« Agbo, thinking », ou les mots de stateLabels).",
      "alt=\"\" le rend décoratif quand le nom de l'agent est déjà écrit à côté.",
      "Immobile en mouvements réduits : ni clignement, ni regard qui suit, ni animation d'état.",
    ],
    api: [
      { prop: "seed", type: "string", text: "N'importe quelle chaîne ; la même graine donne toujours le même bot." },
      { prop: "parts", type: "Partial<BotParts>", text: "Les parties choisies à la main : head, eyes, mouth, antenna, ears, accessory, tone, accent." },
      { prop: "variant", type: '"flat" | "line" | "duotone"', default: '"flat"', text: "Style du dessin." },
      { prop: "state", type: '"idle" | "thinking" | "speaking" | "listening"', default: '"idle"', text: "Ce que fait l'agent." },
      { prop: "size", type: '"sm" | "md" | "lg" | "xl" | number', default: '"md"', text: "32, 40, 56, 80 px, ou une taille en pixels." },
      { prop: "color", type: "string", text: "Remplace la couleur du corps." },
      { prop: "accent", type: "string", text: "Remplace la couleur d'accent." },
      { prop: "shape", type: '"rounded" | "circle"', default: '"rounded"', text: "Forme du fond." },
      { prop: "background", type: "boolean", default: "true", text: "Affiche le fond teinté." },
      { prop: "interactive", type: "boolean", default: "true", text: "Les yeux suivent le pointeur." },
      { prop: "alt", type: "string", default: "seed", text: "Nom accessible ; \"\" pour un avatar décoratif. « Bot » si la graine est vide." },
      { prop: "stateLabels", type: "Partial<Record<state, string>>", text: "Mots ajoutés au nom accessible selon l'état, par exemple { thinking: \"réfléchit\" }." },
    ],
  },
  "bot-3d": {
    lead: "Des bots vivants en 3D pour tes agents IA et tes chatbots, dessinés en temps réel par WebGL, en huit corps : l'orbe de verre d'Ifa, un cube de céramique à écran, un drone de porcelaine à visière, un blob de silicone, un androïde à bras, une capsule sur cou à soufflet, un moniteur rétro et une sphère à plaques. Ils suivent le pointeur des yeux et de la tête, clignent, flottent, et montrent ce que fait l'agent.",
    stack: ["three.js", "WebGL2"],
    variants: [
      { name: "orb · cube · drone", text: "La sphère d'Ifa et sa nébuleuse, la céramique émaillée à écran, la porcelaine à visière.", href: "/bots" },
      { name: "blob · android", text: "Un blob de silicone souple qui tremble, ondule et parle de tout son corps ; un androïde dont les mains écoutent, réfléchissent et saluent." },
      { name: "capsule · monitor · kinetic", text: "Une capsule qui sort la tête sur son cou à soufflet, un moniteur rétro qui pivote sur son pied, une sphère dont les plaques s'ouvrent avec la voix." },
      { name: "eyes", text: "Chaque corps propose les yeux qui lui vont : amandes d'Ifa, ronds, pilules, visière, points, pixels ou objectif ; accessoires : antenne, casque, ou rien." },
      { name: "idle", text: "Au repos : il flotte, respire, cligne et suit le pointeur ; il se penche au survol et saute de joie au clic." },
      { name: "listening", text: "À l'écoute : des ondes de lumière au sol suivent le niveau audio." },
      { name: "thinking", text: "En réflexion : le regard monte, la lumière intérieure tourne, trois points s'animent." },
      { name: "speaking", text: "En train de parler : une onde ou le contour suit la voix, réelle (level) ou simulée." },
    ],
    a11y: [
      "Décoratif sans label ; avec label, une image nommée ; avec onClick, un vrai bouton atteignable au clavier.",
      "Une image fixe de la même scène en mouvements réduits ; fallbackSrc sans WebGL.",
      "Un seul contexte WebGL pour tous les bots de la page ; le rendu s'arrête hors de l'écran.",
    ],
    api: [
      { prop: "kind", type: '"orb" | "cube" | "drone" | "blob" | "android" | "capsule" | "monitor" | "kinetic"', default: '"orb"', text: "Le corps." },
      { prop: "eyes", type: '"almond" | "round" | "pill" | "visor" | "dot" | "pixel" | "lens"', text: "Le style des yeux, parmi ceux que propose le corps ; sinon son style par défaut." },
      { prop: "accessory", type: '"none" | "antenna" | "headphones"', text: "Ce que porte la tête, parmi ce que propose le corps ; par défaut un casque sur l'orbe, une antenne sur le cube et le moniteur, rien sur les autres." },
      { prop: "variant", type: "number", default: "0", text: "Petite variation des proportions, de -1 à 1." },
      { prop: "state", type: '"idle" | "listening" | "thinking" | "speaking"', default: '"idle"', text: "Ce que fait l'agent." },
      { prop: "level", type: "number | () => number", text: "Niveau audio de 0 à 1 pendant l'écoute et la parole ; une fonction est lue à chaque image." },
      { prop: "color", type: "string", text: "Couleur du corps : une couleur CSS ou var(--token) ; --primary par défaut." },
      { prop: "accent", type: "string", text: "Couleur de lumière (yeux, anneaux) ; --brand-2 par défaut." },
      { prop: "size", type: "number", default: "160", text: "Largeur et hauteur en pixels ; sous 120 px, un rendu plus léger." },
      { prop: "followPointer", type: "boolean", default: "true", text: "Les yeux et la tête suivent le pointeur." },
      { prop: "onClick", type: "(event) => void", text: "Fait du bot un bouton ; un clic lui donne des yeux rieurs et un saut." },
      { prop: "label", type: "string", text: "Nom accessible." },
      { prop: "fallbackSrc", type: "string", text: "Image affichée sans WebGL." },
    ],
  },
};

export function getItemDoc(name: string): ItemDoc | undefined {
  return ITEM_DOCS[name];
}

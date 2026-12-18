/*
 * Lot 17, first part: more showcase items rebuilt from earlier sites and apps. Appended to
 * REFINED_ITEMS in items.ts; items.test.ts checks the whole list against registry-refined.json.
 */
import type { ItemProp } from "@/components/site/item-docs";
import type { RefinedItem, RefinedSection } from "./items";

const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes ajoutées au conteneur." };
const PAUSE_NOTE = "L'animation s'arrête hors de l'écran et dans un onglet caché.";

/** The sections this part adds to the catalogue. */
export const LOT17_1_SECTIONS: { id: RefinedSection; label: string }[] = [{ id: "outils", label: "Outils d'application" }];

export const LOT17_1_ITEMS: RefinedItem[] = [
  /* ------------------------------------------------------------ navigation */
  {
    slug: "radial-menu",
    section: "navigation",
    sub: "n-menus",
    title: "Menu radial",
    lead: "Un bouton rond qui déploie ses actions autour de lui, en arc ou en spirale, une à une avec un léger ressort. Chaque action montre son nom au survol et au focus.",
    origin: "Refait d'après les actions radiales en spirale d'une ancienne app : arc ou spirale au choix, vrai motif de menu, clavier complet.",
    usage: `import { RadialMenu } from "@/components/dahomey/refined/radial-menu"

<RadialMenu
  label="Créer"
  start={-180}
  end={0}
  actions={[
    { label: "Note", icon: <StickyNote />, onSelect: () => {} },
    { label: "Tâche", icon: <ListTodo />, onSelect: () => {} },
  ]}
/>`,
    a11y: [
      "Motif menu : le déclencheur annonce un menu (aria-haspopup, aria-expanded), les actions sont des éléments de menu.",
      "Flèches pour tourner d'une action à l'autre, Début et Fin pour sauter ; Échap et Tab ferment, le focus revient au déclencheur.",
      "Fermé, le menu est inert : ses actions ne prennent pas le focus.",
      "Sous prefers-reduced-motion, les actions apparaissent en place, sans ressort.",
    ],
    api: [
      { prop: "actions", type: "{ label, icon, onSelect?, href? }[]", text: "Les actions, dans l'ordre du tour." },
      { prop: "label", type: "string", default: "\"Actions\"", text: "Le nom du déclencheur et du menu." },
      { prop: "start / end", type: "number", default: "-180 / 0", text: "L'arc, en degrés : 0 à droite, -90 en haut." },
      { prop: "radius / spiral", type: "number", default: "92 / 0", text: "Le rayon, et les px ajoutés à chaque action pour une spirale." },
      { prop: "icon", type: "ReactNode", text: "L'icône du déclencheur ; un plus qui devient une croix par défaut." },
      CLASS,
    ],
  },
  {
    slug: "mobile-tab-bar",
    section: "navigation",
    sub: "n-docks",
    title: "Barre d'onglets mobile",
    lead: "La barre du bas d'une app mobile : une seule barre continue, les onglets de part et d'autre d'un bouton central en squircle qui ouvre une feuille d'actions rapides. Un repère glisse sous l'onglet courant.",
    origin: "Refait pour le web d'après la barre d'onglets d'une ancienne app mobile : sans doré, repère qui glisse, vibration courte là où le téléphone en a une.",
    usage: `import { MobileTabBar } from "@/components/dahomey/refined/mobile-tab-bar"

<MobileTabBar
  items={[
    { id: "home", label: "Accueil", icon: <House />, href: "/" },
    { id: "orders", label: "Commandes", icon: <Package />, badge: 3 },
  ]}
  actions={[{ label: "Nouvelle commande", icon: <Plus /> }]}
/>`,
    a11y: [
      "Une navigation nommée ; l'onglet courant porte aria-current=\"page\" et son nombre est dit avec son nom.",
      "Le bouton central annonce un menu ; dans la feuille, flèches haut et bas, Échap ferme et rend le focus.",
      "La vibration (8 ms) ne joue jamais sous prefers-reduced-motion, qui coupe aussi les ressorts.",
    ],
    api: [
      { prop: "items", type: "{ id, label, icon, href?, badge? }[]", text: "Les onglets ; quatre se lisent le mieux, deux de chaque côté." },
      { prop: "value / defaultValue / onValueChange", type: "string", text: "L'onglet courant, contrôlé ou non." },
      { prop: "actions", type: "{ label, icon, onSelect? }[]", text: "Les actions rapides du bouton central ; sans actions, pas de bouton." },
      { prop: "actionLabel / label", type: "string", default: "\"Créer\" / \"Navigation principale\"", text: "Le nom du bouton central et de la navigation." },
      { prop: "haptics", type: "boolean", default: "true", text: "Une vibration courte au toucher, si le téléphone le permet." },
      CLASS,
    ],
  },
  /* ------------------------------------------------------------- annonces */
  {
    slug: "nudge",
    section: "annonces",
    sub: "r-alertes",
    title: "Ligne d'attention",
    lead: "Une phrase qui pointe ce qu'il faut faire maintenant, avec son action, un « plus tard » et une fermeture. Pas d'encadré ni de bande de couleur : un filet se trace, puis les mots arrivent ; fermer replie la ligne.",
    origin: "Refait d'après le « nudge » d'une ancienne app : sans tuile lumineuse, un filet qui se trace et un compteur en mono.",
    usage: `import { Nudge } from "@/components/dahomey/refined/nudge"

<Nudge
  count={3}
  action={{ label: "Relancer", onClick: remind }}
  later={{ label: "Plus tard", onClick: snooze }}
>
  apprenants n'ont pas encore signé la feuille de ce matin.
</Nudge>`,
    a11y: [
      "La ligne est un statut poli : elle est annoncée sans couper la lecture.",
      "Les actions sont de vrais boutons (ou des liens avec href) ; la croix est nommée (« Masquer »).",
      "Sous prefers-reduced-motion, la ligne est là d'emblée et se ferme sans repli.",
    ],
    api: [
      { prop: "children", type: "ReactNode", text: "La phrase." },
      { prop: "count", type: "number", text: "Le nombre de choses qui attendent, en tête de ligne." },
      { prop: "action / later", type: "{ label, onClick?, href? }", text: "L'action principale et la sortie discrète." },
      { prop: "onDismiss", type: "() => void", text: "Appelé une fois la ligne repliée." },
      { prop: "dismissLabel", type: "string", default: "\"Masquer\"", text: "Le nom de la croix." },
      CLASS,
    ],
  },
  /* ------------------------------------------------------------- sections */
  {
    slug: "legal-page",
    section: "sections",
    sub: "ecrans-aide",
    title: "Page légale",
    lead: "Conditions, confidentialité, mentions : un titre avec la date de mise à jour et le temps de lecture, un sommaire qui suit la lecture, des sections numérotées avec un lien d'ancre sur chaque titre.",
    origin: "Refait d'après le pied de page et la page légale d'anciennes landings : sommaire collant, numéros, texte posé pour la lecture.",
    usage: `import { LegalPage } from "@/components/dahomey/refined/legal-page"

<LegalPage
  title="Politique de confidentialité"
  updated="3 décembre 2026"
  sections={[{ id: "donnees", title: "Données collectées", body: <p>…</p> }]}
/>`,
    a11y: [
      "Un article avec un vrai titre de niveau 1, des sections nommées par leur titre de niveau 2.",
      "Le sommaire est une navigation nommée ; la section lue porte aria-current=\"location\".",
      "Sous 40rem de conteneur, le sommaire se replie dans un disclosure natif au-dessus du texte.",
    ],
    api: [
      { prop: "title / eyebrow", type: "string", text: "Le titre et la ligne au-dessus." },
      { prop: "updated", type: "string", text: "La date de mise à jour, écrite comme tu veux l'afficher." },
      { prop: "intro", type: "ReactNode", text: "Le chapeau sous le titre." },
      { prop: "sections", type: "{ id, title, body }[]", text: "Les sections ; id sert d'ancre." },
      { prop: "stickyTop", type: "number", default: "96", text: "L'espace laissé au-dessus du sommaire collant (sous un en-tête fixe)." },
      { prop: "contentsLabel / updatedLabel / minutesLabel", type: "…", text: "Les textes intégrés." },
      CLASS,
    ],
  },
  {
    slug: "tool-funnel",
    section: "sections",
    sub: "blocs-integrations",
    title: "Entonnoir d'outils",
    lead: "Beaucoup d'outils, un seul espace : chaque couloir rassemble les outils d'un usage, leurs icônes voyagent sur des filets qui se resserrent jusqu'à une carte unique, qui nomme le dernier arrivé.",
    origin: "Refait d'après la scène « outils » d'une ancienne landing : géométrie calculée, couloirs en travers ou en hauteur selon la place, sans logos de marques.",
    usage: `import { ToolFunnel } from "@/components/dahomey/refined/tool-funnel"

<ToolFunnel
  lanes={[{ label: "Ventes", marks: [{ name: "Tableur", icon: <Sheet /> }] }]}
  target={{ name: "Ton espace", caption: "Tout au même endroit" }}
/>`,
    a11y: [
      "Les couloirs sont des listes nommées, la carte est du texte : les icônes qui voyagent sont décoratives.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, les icônes restent dans leurs couloirs.",
    ],
    api: [
      { prop: "lanes", type: "{ label, marks: { name, icon }[] }[]", text: "Les usages et leurs outils ; trois couloirs se lisent le mieux." },
      { prop: "target", type: "{ name, caption?, icon? }", text: "L'espace où tout arrive." },
      { prop: "arrivedLabel / countLabel", type: "string / (outils, usages) => string", text: "Les textes de la carte." },
      CLASS,
    ],
  },
  {
    slug: "segment-spotlight",
    section: "sections",
    sub: "blocs-fonctionnalites",
    title: "Offre par public",
    lead: "Une offre racontée à chaque public : un onglet par segment, et pour chacun une phrase, trois points, la parole de quelqu'un de ce segment et une photo avec un chiffre.",
    origin: "Refait d'après les sections témoignages et « segment spotlight » d'un ancien site : onglets, vraies photos, un seul chiffre réel par segment.",
    usage: `import { SegmentSpotlight } from "@/components/dahomey/refined/segment-spotlight"

<SegmentSpotlight
  segments={[{
    id: "independants", label: "Indépendants", title: "…",
    points: ["…"], image: { src: "/photo.webp", alt: "…" },
    quote: { text: "…", name: "Awa Mensah", role: "Traductrice" },
  }]}
/>`,
    a11y: [
      "Motif onglets : flèches gauche et droite, Début et Fin ; un seul onglet dans l'ordre du Tab.",
      "Chaque panneau est nommé par son onglet ; la citation est une figure avec sa légende.",
      "Sous prefers-reduced-motion, le panneau change sans fondu.",
    ],
    api: [
      { prop: "segments", type: "{ id, label, title, text?, points?, image, quote?, stat? }[]", text: "Les publics et ce qu'on leur dit." },
      { prop: "label", type: "string", default: "\"Pour qui\"", text: "Le nom de la liste d'onglets." },
      CLASS,
    ],
  },
  {
    slug: "scroll-tilt-screen",
    section: "sections",
    sub: "an-defilement",
    title: "Écran qui se redresse",
    lead: "Un écran couché vers l'arrière qui se redresse quand on y arrive : il part incliné et un peu plus petit, et se pose à plat, à taille réelle, à hauteur de lecture ; le titre suit le même pas.",
    origin: "Recréé d'après l'effet de tablette qui pivote au défilement d'un ancien site : transformations seulement, écrites dans une frame, sans re-rendu.",
    usage: `import { ScrollTiltScreen } from "@/components/dahomey/refined/scroll-tilt-screen"

<ScrollTiltScreen heading={<h2>Tout ton planning, d'un coup d'œil</h2>}>
  <img src="/ecran.webp" alt="…" className="size-full object-cover" />
</ScrollTiltScreen>`,
    a11y: [
      "Le mouvement suit le défilement, il ne joue jamais seul ; le contenu de l'écran reste lisible à toute étape.",
      "Le contenu garde sa propre sémantique (texte alternatif de l'image, etc.).",
      "Sous prefers-reduced-motion, l'écran est à plat et immobile.",
    ],
    api: [
      { prop: "heading", type: "ReactNode", text: "Le titre au-dessus de l'écran." },
      { prop: "children", type: "ReactNode", text: "Ce que montre l'écran : une image, une maquette." },
      { prop: "tilt", type: "number", default: "20", text: "L'inclinaison de départ, en degrés." },
      { prop: "container", type: "RefObject<HTMLElement>", text: "Un élément qui défile à la place de la fenêtre." },
      { prop: "aspect", type: "string", default: "\"16 / 10\"", text: "Les proportions de l'écran." },
      CLASS,
    ],
  },
  {
    slug: "eligibility-check",
    section: "sections",
    sub: "blocs-simulateurs",
    title: "Test d'éligibilité",
    lead: "Quelques questions oui ou non, une à la fois, une règle qui se remplit, puis un verdict : la rosette et l'étape suivante si tout va, ou ce qui bloque, chaque point avec un retour vers sa question.",
    origin: "Refait d'après la section « éligibilité » d'une ancienne landing : une question à la fois, raisons écrites, retour en arrière.",
    usage: `import { EligibilityCheck } from "@/components/dahomey/refined/eligibility-check"

<EligibilityCheck
  questions={[{ id: "salarie", text: "Es-tu salarié ?", expect: true, reason: "Réservé aux salariés." }]}
  action={{ label: "Prendre rendez-vous", href: "/rdv" }}
/>`,
    a11y: [
      "Chaque question est un groupe nommé de deux boutons à bascule (Oui, Non) ; la réponse donnée est pressée.",
      "Le focus suit : sur la question suivante, puis sur le verdict, qui est annoncé.",
      "Sous prefers-reduced-motion, les questions changent sans glissement.",
    ],
    api: [
      { prop: "questions", type: "{ id, text, help?, expect, reason }[]", text: "Les questions ; expect est la réponse qui garde éligible." },
      { prop: "action", type: "{ label, href }", text: "L'étape suivante avec un verdict positif." },
      { prop: "eligibleTitle / eligibleText / ineligibleTitle / ineligibleText", type: "string | ReactNode", text: "Les textes du verdict." },
      { prop: "onComplete", type: "(eligible, answers) => void", text: "Appelé à la dernière réponse." },
      { prop: "yesLabel / noLabel / backLabel / restartLabel", type: "string", text: "Les textes des boutons." },
      CLASS,
    ],
  },
  {
    slug: "feature-illustrations",
    section: "sections",
    sub: "il-interface",
    title: "Illustrations de fonctionnalités",
    lead: "Quatre petites scènes en traits pour des cartes de fonctionnalités, qui tournent en boucle sans bruit : la concentration, la vitesse, la montée en charge et la mise en ligne.",
    origin: "Concepts recréés d'après les illustrations d'un ancien site, elles-mêmes inspirées d'une landing connue : compositions et titres neufs, traits et couleurs du thème.",
    usage: `import { FeatureCard, FeatureIllustration } from "@/components/dahomey/refined/feature-illustrations"

<FeatureCard kind="focus" title="Une chose à la fois" text="…" />
<FeatureIllustration kind="release" releaseSteps={["Commit", "Relecture", "Tests", "En ligne", "v2.4"]} />`,
    a11y: [
      "Les scènes sont décoratives (aria-hidden) : le sens est dans le titre et le texte de la carte.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, chaque scène est une image fixe.",
    ],
    api: [
      { prop: "kind", type: "\"focus\" | \"speed\" | \"scale\" | \"release\"", text: "La scène." },
      { prop: "releaseSteps", type: "string[]", text: "Les quatre étapes et l'étiquette de version de la scène « release »." },
      { prop: "FeatureCard", type: "{ kind, title, text }", text: "La carte toute faite : scène, titre et texte." },
      CLASS,
    ],
  },
  /* ------------------------------------------------------------- affichage */
  {
    slug: "card-grid",
    section: "affichage",
    sub: "a-cartes",
    title: "Grille de cartes et aperçu",
    lead: "Une grille de cartes photo avec des filtres par catégorie, et un aperçu qui s'ouvre par-dessus : la photo en grand, le texte, les détails et un lien, avec précédent et suivant.",
    origin: "Refait d'après la grille de cartes et l'aperçu de carte d'un ancien site : vraies photos, filtres, aperçu en dialogue natif.",
    usage: `import { CardGrid } from "@/components/dahomey/refined/card-grid"

<CardGrid
  cards={[{
    id: "ganvie", title: "Ganvié", category: "Reportage", meta: "2026 · Lac Nokoué",
    image: { src: "/ganvie.webp", alt: "Maisons sur pilotis" }, description: "…",
  }]}
/>`,
    a11y: [
      "Les filtres sont des boutons à bascule (aria-pressed) dans un groupe nommé.",
      "L'aperçu est un dialogue modal natif : Échap ferme, le focus revient à la carte ; ← et → passent d'une carte à l'autre.",
      "Sous prefers-reduced-motion, ni zoom de l'image ni glissement de l'aperçu.",
    ],
    api: [
      { prop: "cards", type: "{ id, title, category, image, meta?, description?, details?, href? }[]", text: "Les cartes ; les catégories en sont tirées." },
      { prop: "allLabel / filterLabel / linkLabel", type: "string", text: "Les textes des filtres et du lien." },
      { prop: "closeLabel / prevLabel / nextLabel", type: "string", text: "Les noms des boutons de l'aperçu." },
      CLASS,
    ],
  },
  {
    slug: "photo-gallery",
    section: "affichage",
    sub: "m-images",
    title: "Galerie par albums",
    lead: "Des photos rangées en albums (avant, pendant, après ; par pièce, par jour) : des onglets sur une grille dont la première photo est grande, et une visionneuse plein écran avec légende, compteur, vignettes, flèches et balayage.",
    origin: "Refait d'après la galerie photo de chantier d'une ancienne app : albums en onglets, visionneuse au clavier et au doigt.",
    usage: `import { PhotoGallery } from "@/components/dahomey/refined/photo-gallery"

<PhotoGallery
  albums={[{ id: "avant", label: "Avant", photos: [{ src: "/a.webp", alt: "…", date: "12 mars" }] }]}
/>`,
    a11y: [
      "Motif onglets pour les albums ; chaque vignette est un bouton nommé par sa photo.",
      "La visionneuse est un dialogue modal natif : Échap ferme et rend le focus, ← et → changent de photo, la vignette courante est marquée.",
      "Sous prefers-reduced-motion, pas de fondu ni de zoom.",
    ],
    api: [
      { prop: "albums", type: "{ id, label, photos: { src, alt, caption?, date? }[] }[]", text: "Les albums et leurs photos." },
      { prop: "label", type: "string", default: "\"Albums\"", text: "Le nom de la liste d'onglets." },
      { prop: "openLabel / closeLabel / prevLabel / nextLabel", type: "…", text: "Les noms des boutons." },
      CLASS,
    ],
  },
  {
    slug: "text-flip",
    section: "affichage",
    sub: "an-texte",
    title: "Mot qui change",
    lead: "Un mot dans une phrase qui change sur place : les lettres du suivant montent une à une pendant que la pastille s'ajuste à la nouvelle largeur avec un ressort.",
    origin: "Recréé d'après le « container text flip » d'un ancien site : pastille teintée du thème, quelques tours puis repos, pause au survol.",
    usage: `import { TextFlip } from "@/components/dahomey/refined/text-flip"

<h2>Des interfaces <TextFlip words={["rapides", "lisibles", "à ta marque"]} /></h2>`,
    a11y: [
      "Les lecteurs d'écran lisent tous les mots une fois, en liste ; la partie animée est masquée.",
      "Elle fait quelques tours puis se pose sur le premier mot ; elle attend sous le pointeur, hors de l'écran et dans un onglet caché.",
      "Sous prefers-reduced-motion, le premier mot, immobile.",
    ],
    api: [
      { prop: "words", type: "string[]", text: "Les mots, dans l'ordre." },
      { prop: "interval", type: "number", default: "2400", text: "Le temps sur chaque mot, en ms." },
      { prop: "rounds", type: "number", default: "4", text: "Les tours avant de se poser (Infinity pour continuer)." },
      { prop: "tone", type: "\"primary\" | \"brand-2\" | \"brand-3\" | \"neutral\"", default: "\"primary\"", text: "La teinte de la pastille." },
      CLASS,
    ],
  },
  {
    slug: "stroke-highlight",
    section: "affichage",
    sub: "an-texte",
    title: "Surlignage tracé",
    lead: "Des mots marqués à la main : souligné, double trait, cercle, encadré, barré ou surligneur, tracé quand les mots arrivent à l'écran (ou au survol), dans la couleur du thème.",
    origin: "Refait d'après le surlignage tracé d'un ancien site : six tracés, enchaînables avec un délai.",
    usage: `import { StrokeHighlight } from "@/components/dahomey/refined/stroke-highlight"

<p>Un registre <StrokeHighlight kind="circle">pensé pour durer</StrokeHighlight>.</p>`,
    a11y: [
      "Le tracé est décoratif ; passe as=\"mark\" ou as=\"del\" quand il porte un sens.",
      "Il se trace une seule fois, à l'arrivée à l'écran.",
      "Sous prefers-reduced-motion, le tracé est là d'emblée.",
    ],
    api: [
      { prop: "kind", type: "\"underline\" | \"double\" | \"circle\" | \"box\" | \"strike\" | \"marker\"", default: "\"underline\"", text: "Le tracé." },
      { prop: "tone", type: "\"primary\" | \"brand-2\" | \"brand-3\" | \"foreground\"", default: "\"primary\"", text: "La couleur." },
      { prop: "trigger", type: "\"view\" | \"hover\"", default: "\"view\"", text: "À l'arrivée à l'écran ou au survol." },
      { prop: "delay / duration", type: "number", default: "0 / 700", text: "Pour enchaîner plusieurs tracés, en ms." },
      { prop: "as", type: "\"span\" | \"mark\" | \"em\" | \"strong\" | \"del\"", default: "\"span\"", text: "La balise." },
      CLASS,
    ],
  },
  {
    slug: "choice-cards",
    section: "affichage",
    sub: "f-cases",
    title: "Cartes de choix",
    lead: "De grands choix en cartes : une tuile d'icône, un titre, une ligne, un badge. Un choix (radios) ou plusieurs (cases), avec de vrais champs dessous ; la carte choisie prend le contour du thème et la rosette.",
    origin: "Refait d'après les cartes de choix d'une ancienne app : sans tuile lumineuse, vraies entrées de formulaire.",
    usage: `import { ChoiceCards } from "@/components/dahomey/refined/choice-cards"

<ChoiceCards
  legend="Pour qui crées-tu cet espace ?"
  options={[{ value: "moi", title: "Pour moi", description: "…", icon: <User /> }]}
/>`,
    a11y: [
      "Un fieldset avec sa légende ; des radios ou des cases natives, donc flèches et Espace comme partout.",
      "La description de chaque carte est liée à son champ (aria-describedby).",
      "Le choix se voit par le contour, la tuile et la rosette, pas par la couleur seule.",
    ],
    api: [
      { prop: "options", type: "{ value, title, description?, icon?, badge?, disabled? }[]", text: "Les choix." },
      { prop: "legend / hint", type: "string", text: "La question et sa précision." },
      { prop: "multiple", type: "boolean", default: "false", text: "Plusieurs choix (cases) au lieu d'un (radios)." },
      { prop: "value / defaultValue / onValueChange", type: "string[]", text: "Les valeurs choisies, contrôlées ou non." },
      { prop: "name / columns", type: "string / 2 | 3 | 4", text: "Le nom du champ ; les colonnes en grand." },
      CLASS,
    ],
  },
  /* ---------------------------------------------------------------- outils */
  {
    slug: "gantt",
    section: "outils",
    sub: "col-projets",
    title: "Diagramme de Gantt",
    lead: "Les tâches à gauche, la frise à droite, dans un seul défilement. Les barres se déplacent en les glissant et s'étirent par les deux bouts, au jour près ; des flèches relient les dépendances ; trois zooms.",
    origin: "Comportement d'un outil de gestion de projet open source, réécrit de zéro sans en lire le code : groupes, dépendances, aujourd'hui, clavier.",
    usage: `import { Gantt } from "@/components/dahomey/refined/gantt"

<Gantt
  today="2026-12-18"
  defaultTasks={[
    { id: "a", name: "Cadrage", start: "2026-12-14", end: "2026-12-18", progress: 1 },
    { id: "b", name: "Maquettes", start: "2026-12-21", end: "2027-01-08", dependsOn: ["a"] },
  ]}
/>`,
    a11y: [
      "Chaque barre est un arrêt du clavier, nommée par sa tâche et ses dates ; ← et → la déplacent d'un jour, Maj + ← et → changent sa fin.",
      "Chaque changement est annoncé (région polie).",
      "La liste des tâches reste lisible seule, collée à gauche pendant le défilement.",
    ],
    api: [
      { prop: "tasks / defaultTasks / onTasksChange", type: "GanttTask[]", text: "Les tâches : id, name, start, end (AAAA-MM-JJ, fin comprise), progress, group, dependsOn, tone." },
      { prop: "today", type: "string", text: "Le jour marqué d'un trait." },
      { prop: "defaultZoom", type: "\"week\" | \"month\" | \"quarter\"", default: "\"month\"", text: "Le zoom de départ." },
      { prop: "height", type: "number", default: "420", text: "La hauteur du défilement, en px." },
      { prop: "months / dayLetters / zoomLabels / describe", type: "…", text: "Les textes et la phrase annoncée pour une tâche." },
      CLASS,
    ],
  },
  {
    slug: "sprint-panel",
    section: "outils",
    sub: "col-projets",
    title: "Sprints et burndown",
    lead: "Les sprints et celui qu'on regarde : la liste (en cours, à venir, terminés) avec leur avancée, et pour le sprint choisi les dates, l'objectif, le périmètre, un burndown face à la ligne idéale et le travail par état.",
    origin: "Comportement des cycles d'un outil de gestion de projet open source, réécrit de zéro sans en lire le code ; le rythme est dit en mots.",
    usage: `import { SprintPanel } from "@/components/dahomey/refined/sprint-panel"

<SprintPanel
  sprints={[{ id: "s12", name: "Sprint 12", start: "2026-12-07", end: "2026-12-20", status: "active", scope: 34, remaining: [34, 32, 30] }]}
/>`,
    a11y: [
      "La liste est une navigation ; le sprint choisi porte aria-current, les flèches passent d'un sprint à l'autre.",
      "Le détail est annoncé à chaque choix ; l'avance ou le retard est écrit, pas montré par la couleur seule.",
      "Le graphique est décoratif : ses chiffres sont dans le texte au-dessus.",
    ],
    api: [
      { prop: "sprints", type: "Sprint[]", text: "id, name, start, end, status, goal, scope, remaining (le reste à faire chaque soir), byState." },
      { prop: "defaultSelected", type: "string", text: "Le sprint ouvert au départ ; le premier en cours sinon." },
      { prop: "unit", type: "string", default: "\"pts\"", text: "L'unité de travail." },
      { prop: "locale / groupLabels / todayLabel", type: "…", text: "Le format des dates et les textes." },
      CLASS,
    ],
  },
  {
    slug: "record-drawer",
    section: "outils",
    sub: "col-crm",
    title: "Fiche dans un tiroir",
    lead: "La fiche d'un contact ou d'une affaire dans un tiroir qui glisse depuis la droite : qui c'est, l'étape à faire avancer, appeler, écrire ou noter, puis l'activité et la fiche. Précédent et suivant parcourent une liste sans fermer.",
    origin: "Refait d'après le tiroir de prospect d'une ancienne app d'admin (plus de mille lignes) : l'essentiel, en un composant.",
    usage: `import { RecordDrawer } from "@/components/dahomey/refined/record-drawer"

<RecordDrawer
  open={open}
  onOpenChange={setOpen}
  record={prospect}
  stages={[{ id: "new", label: "Nouveau" }, { id: "won", label: "Gagné" }]}
  onStageChange={move}
  onAddNote={addNote}
/>`,
    a11y: [
      "Un dialogue modal natif nommé par le contact : Échap ferme, le focus revient où il était.",
      "Les étapes sont des boutons, l'étape courante porte aria-current=\"step\" ; Activité et Fiche suivent le motif onglets.",
      "Ctrl + Entrée ajoute la note ; sous prefers-reduced-motion, le tiroir apparaît sans glisser.",
    ],
    api: [
      { prop: "open / onOpenChange", type: "boolean / (open) => void", text: "L'état ouvert, contrôlé." },
      { prop: "record", type: "{ name, role?, company?, email?, phone?, stage, value?, owner?, tags?, fields?, activity }", text: "La fiche et son activité." },
      { prop: "stages / onStageChange", type: "{ id, label }[] / (id) => void", text: "Les étapes et le changement d'étape." },
      { prop: "onAddNote", type: "(text) => void", text: "Appelé avec la note écrite." },
      { prop: "position / onPrev / onNext", type: "{ index, total } / () => void", text: "Pour parcourir une liste." },
      { prop: "labels", type: "Partial<…>", text: "Les textes intégrés." },
      CLASS,
    ],
  },
  {
    slug: "entity-graph",
    section: "outils",
    sub: "g-flux",
    title: "Graphe d'entités",
    lead: "Un graphe de personnes, d'entreprises et de lieux posé par des forces : la taille suit les liens, la couleur le type. Choisir un nœud l'éclaire avec ses voisins et liste ses liens à côté ; les nœuds se déplacent à la main.",
    origin: "Refait d'après le graphe d'entités d'une ancienne app : mise en page calculée sans bibliothèque, toujours la même, panneau texte à côté.",
    usage: `import { EntityGraph } from "@/components/dahomey/refined/entity-graph"

<EntityGraph
  types={[{ id: "personne", label: "Personnes", tone: "primary" }]}
  nodes={[{ id: "awa", label: "Awa Mensah", type: "personne" }]}
  links={[{ source: "awa", target: "agbo", label: "dirige" }]}
/>`,
    a11y: [
      "Un seul arrêt dans le graphe ; les flèches vont au nœud le plus proche dans cette direction, Entrée ou Espace choisit, Échap efface.",
      "Chaque nœud dit son nom, son type et son nombre de liens ; le panneau à côté est la version texte, ses voisins sont des boutons.",
      "Sous prefers-reduced-motion, aucun fondu.",
    ],
    api: [
      { prop: "nodes", type: "{ id, label, type }[]", text: "Les entités." },
      { prop: "links", type: "{ source, target, label? }[]", text: "Les liens ; label s'affiche dans le panneau." },
      { prop: "types", type: "{ id, label, tone? }[]", text: "Les types, leur couleur et la légende." },
      { prop: "defaultSelected", type: "string", text: "Le nœud choisi au départ." },
      { prop: "label / emptyText / linksLabel", type: "…", text: "Les textes." },
      CLASS,
    ],
  },
  {
    slug: "accounting-export",
    section: "outils",
    sub: "co-factures",
    title: "Export comptable",
    lead: "L'export d'un écran de facturation : un mois, un trimestre ou une année, un format (CSV pour tableur, ou fichier des écritures au format FEC), les premières lignes, l'équilibre débit-crédit, puis le téléchargement.",
    origin: "Refait d'après l'export comptable d'une ancienne app : fichier construit dans le navigateur, rien n'est envoyé.",
    usage: `import { AccountingExport } from "@/components/dahomey/refined/accounting-export"

<AccountingExport
  entries={[{ date: "2026-11-03", journal: "VT", number: "VT-118", account: "411000", label: "Facture F-2026-118", debit: 120000, credit: 0 }]}
/>`,
    a11y: [
      "Période en boutons à bascule, période précise dans une liste native, format en radios.",
      "L'aperçu est un vrai tableau avec sa légende et ses en-têtes ; l'équilibre est écrit.",
      "Le téléchargement est annoncé (nom du fichier, nombre de lignes).",
    ],
    api: [
      { prop: "entries", type: "LedgerEntry[]", text: "Les lignes d'écritures : date, journal, number, account, label, piece, debit, credit (en centimes)." },
      { prop: "journals", type: "Record<string, string>", text: "Les noms des journaux pour le FEC." },
      { prop: "currency / locale", type: "string", default: "\"EUR\" / \"fr-FR\"", text: "Le format des montants." },
      { prop: "fileName", type: "(format, période) => string", text: "Le nom du fichier." },
      { prop: "onExport", type: "({ name, content, format, period }) => void", text: "Appelé avec le fichier construit." },
      CLASS,
    ],
  },
  {
    slug: "usage-caps",
    section: "outils",
    sub: "r-progression",
    title: "Coûts et plafonds",
    lead: "La dépense face aux plafonds pour des services au compteur (modèles d'IA, SMS, stockage) : par ligne le mois en cours, le plafond, une barre avec la projection en fin de mois, un statut écrit et le rythme jour par jour ; le plafond se change sur place.",
    origin: "Refait d'après le panneau des coûts IA et des plafonds d'une ancienne app : projection, statuts écrits, champ à pas.",
    usage: `import { UsageCaps } from "@/components/dahomey/refined/usage-caps"

<UsageCaps
  dayOfMonth={18}
  daysInMonth={31}
  rows={[{ id: "chat", label: "Assistant", detail: "modèle moyen", spent: 4210, cap: 8000, daily: [180, 240, 210] }]}
  onCapChange={(id, cap) => save(id, cap)}
/>`,
    a11y: [
      "Chaque statut est écrit (« Plus de 80 % »), jamais dit par la couleur seule.",
      "Le plafond est un champ nommé, avec ses boutons − et + nommés ; flèches haut et bas changent d'un pas.",
      "Les barres et les courbes sont décoratives : leurs chiffres sont écrits à côté.",
    ],
    api: [
      { prop: "rows", type: "{ id, label, detail?, spent, cap, daily? }[]", text: "Les services, en centimes." },
      { prop: "dayOfMonth / daysInMonth", type: "number", text: "Pour la projection en fin de mois." },
      { prop: "onCapChange", type: "(id, cap) => void", text: "Appelé quand un plafond change." },
      { prop: "step", type: "number", default: "1000", text: "Le pas du champ, en centimes." },
      { prop: "currency / locale / title / statusLabels", type: "…", text: "Le format et les textes." },
      CLASS,
    ],
  },
  {
    slug: "emoji-reactions",
    section: "outils",
    sub: "f-notation",
    title: "Réactions",
    lead: "Les réactions sous un message : une pastille par emoji avec son nombre (la tienne est marquée et se retire d'un clic, les noms s'affichent au survol) et un sélecteur : recherche en français, quatre groupes, les récents en tête.",
    origin: "Comportement des réactions d'un outil de gestion de projet open source, réécrit de zéro sans en lire le code.",
    usage: `import { EmojiReactions } from "@/components/dahomey/refined/emoji-reactions"

<EmojiReactions
  defaultValue={[{ emoji: "👍", count: 3, people: ["Awa", "Koffi", "Inès"] }]}
  onValueChange={save}
/>`,
    a11y: [
      "Chaque pastille est un bouton à bascule qui dit l'emoji et qui a réagi.",
      "Le sélecteur s'ouvre sur sa recherche ; ↓ entre dans la grille, les flèches s'y déplacent, Entrée choisit, Échap ferme et rend le focus.",
      "Sous prefers-reduced-motion, la pastille ne rebondit pas.",
    ],
    api: [
      { prop: "value / defaultValue / onValueChange", type: "{ emoji, count, mine?, people? }[]", text: "Les réactions, contrôlées ou non." },
      { prop: "me", type: "string", default: "\"Toi\"", text: "Ton nom dans la liste de qui a réagi." },
      { prop: "columns", type: "number", default: "8", text: "Les colonnes de la grille." },
      { prop: "addLabel / searchLabel / emptyLabel / recentLabel", type: "string", text: "Les textes." },
      CLASS,
    ],
  },
  {
    slug: "voice-picker",
    section: "outils",
    sub: "ia-voix",
    title: "Choix de voix",
    lead: "Choisir une voix à l'oreille : chaque ligne a son bouton d'écoute, dont l'anneau se remplit pendant l'extrait ; un seul extrait joue à la fois, et quitter la page l'arrête.",
    origin: "Refait d'après le choix de voix d'un ancien assistant vocal : lecture exclusive, nettoyage au démontage, choix séparé de l'écoute.",
    usage: `import { VoicePicker } from "@/components/dahomey/refined/voice-picker"

<VoicePicker
  voices={[{ id: "awa", name: "Awa", language: "Français", description: "Chaleureuse, posée", src: "/voix/awa.mp3" }]}
  onValueChange={setVoice}
/>`,
    a11y: [
      "Le choix est un groupe de radios ; l'écoute est un bouton à part, qui dit quelle voix il joue et s'il joue.",
      "Lancer un extrait arrête l'autre ; rien ne joue sans un geste.",
      "Sous prefers-reduced-motion, les barres restent immobiles (l'anneau suit toujours la lecture).",
    ],
    api: [
      { prop: "voices", type: "{ id, name, description?, language?, src }[]", text: "Les voix et leurs extraits." },
      { prop: "value / defaultValue / onValueChange", type: "string", text: "La voix choisie, contrôlée ou non." },
      { prop: "legend", type: "string", default: "\"Voix de l'assistant\"", text: "Le nom du groupe." },
      { prop: "playLabel / pauseLabel", type: "(nom) => string", text: "Les noms du bouton d'écoute." },
      CLASS,
    ],
  },
  {
    slug: "split-editor",
    section: "outils",
    sub: "f-zones",
    title: "Éditeur à double vue",
    lead: "Un éditeur d'article à deux faces : écrire en Markdown à gauche, lire le résultat à droite, les deux défilant ensemble ; ou une seule des deux. Barre d'outils, raccourcis, nombre de mots et temps de lecture.",
    origin: "Refait d'après l'éditeur d'article et la double vue d'une ancienne app : petit Markdown maison, aucun HTML injecté.",
    usage: `import { SplitEditor } from "@/components/dahomey/refined/split-editor"

<SplitEditor defaultValue={"# Titre\\n\\nUn paragraphe **important**."} onValueChange={save} />`,
    a11y: [
      "La zone d'écriture est nommée ; la barre d'outils est un toolbar, chaque outil dit son raccourci (Ctrl ou ⌘ + B, I, K).",
      "L'aperçu est une région nommée qui se parcourt au clavier ; il est construit en éléments, sans HTML venu du texte.",
      "Les vues sont des boutons à bascule ; sous 40rem, la double vue laisse la place à l'écriture.",
    ],
    api: [
      { prop: "value / defaultValue / onValueChange", type: "string", text: "Le texte Markdown, contrôlé ou non." },
      { prop: "defaultView", type: "\"write\" | \"split\" | \"preview\"", default: "\"split\"", text: "La vue de départ." },
      { prop: "height", type: "number", default: "420", text: "La hauteur des deux faces, en px." },
      { prop: "label / viewLabels", type: "…", text: "Le nom de la zone et des vues." },
      { prop: "MarkdownView", type: "{ source }", text: "L'aperçu seul, à réutiliser ailleurs." },
      CLASS,
    ],
  },
];

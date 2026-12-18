/*
 * The showcase family (« Vitrine et navigation »): one entry per registry item of
 * registry-refined.json, with its French copy, its API and its keyboard notes. items.test.ts
 * checks this list against the registry file. Each item is a rebuilt version of a pattern that
 * was a good idea in an earlier site but not good enough to take as it was.
 */
import type { ItemProp } from "@/components/site/item-docs";
import { SCREEN_ITEMS } from "./items-screens";
import { REFINED_ITEMS_2 } from "./items-2";
import { LOT17_1_ITEMS, LOT17_1_SECTIONS } from "./items-lot17-1";
import { LOT17_3_ITEMS, LOT17_3_SECTIONS } from "./items-lot17-3";

export type RefinedSection = "navigation" | "annonces" | "sections" | "affichage" | "maquettes" | "details" | "effets" | "abonnement" | "ecrans" | "outils";

export const REFINED_SECTIONS: { id: RefinedSection; label: string }[] = [
  { id: "navigation", label: "Navigation" },
  { id: "annonces", label: "Bannières" },
  { id: "sections", label: "Sections de page" },
  { id: "affichage", label: "Cartes et repères" },
  { id: "maquettes", label: "Maquettes produit" },
  { id: "details", label: "Détails et contenus" },
  { id: "effets", label: "Effets de texte et de curseur" },
  { id: "abonnement", label: "Abonnement et fidélité" },
  { id: "ecrans", label: "Écrans d'app" },
];

export type RefinedItem = {
  slug: string;
  section: RefinedSection;
  /** The usage sub-section it is filed under (lib/usage). */
  sub: string;
  title: string;
  lead: string;
  /** Where the idea comes from, said plainly. */
  origin: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes ajoutées au conteneur." };
const LOCALE: ItemProp = { prop: "locale", type: "\"fr\" | \"en\"", default: "\"fr\"", text: "La langue des textes intégrés." };
const MOTION_NOTE = "Sous prefers-reduced-motion, rien ne glisse ni ne tourne : l'état final s'affiche, immobile.";
const PAUSE_NOTE = "L'animation s'arrête hors de l'écran et dans un onglet caché.";

export const REFINED_ITEMS: RefinedItem[] = [
  /* ------------------------------------------------------------ navigation */
  {
    slug: "mega-menu",
    section: "navigation",
    sub: "blocs-menus",
    title: "Méga-menu à cartes",
    lead: "Un déclencheur qui ouvre un large panneau : des cartes mises en avant à gauche (tuile d'icône, titre, ligne, index numéroté), des colonnes de liens à droite, une ligne de pied. S'ouvre au survol avec un court délai de grâce, au clic partout.",
    origin: "Refait d'après le méga-menu « Solutions » d'une de nos anciennes landings : mêmes trois niveaux, mais en surfaces teintées, sans ombres portées colorées, avec clavier complet.",
    usage: `import { MegaMenu } from "@/components/dahomey/refined/mega-menu"

<MegaMenu
  label="Solutions"
  cards={[{ title: "Formation", description: "…", href: "/formation", icon: <GraduationCap /> }]}
  groups={[{ title: "Par besoin", links: [{ label: "Créer un programme", href: "/creer" }] }]}
  footer={{ text: "Un seul outil.", link: { label: "Tout voir", href: "/fonctionnalites" } }}
/>`,
    a11y: [
      "Motif disclosure : un bouton (aria-expanded, aria-controls) et un panneau de liens.",
      "Flèche bas sur le déclencheur ouvre le panneau sur le premier lien ; flèches haut et bas, Début et Fin parcourent les liens.",
      "Échap ferme et rend le focus au déclencheur ; un clic dehors ou la sortie du focus ferme aussi.",
      "Le lien de la page en cours porte aria-current=\"page\" et le losange.",
      "Le panneau couvre la largeur de l'en-tête (donne-lui relative) ; sur petit écran, range plutôt ces liens dans le menu mobile.",
    ],
    api: [
      { prop: "label", type: "string", text: "Le texte du déclencheur." },
      { prop: "cards", type: "{ title, description, href, icon?, meta? }[]", text: "Les destinations mises en avant, deux à quatre." },
      { prop: "groups", type: "{ title, links, columns?: 1 | 2 }[]", text: "Les colonnes de liens ; un lien a label, href, icon, badge et current." },
      { prop: "footer", type: "{ text, link? }", text: "La ligne sous le panneau." },
      { prop: "align", type: "\"start\" | \"center\" | \"end\"", default: "\"center\"", text: "L'alignement du panneau sous le déclencheur." },
      { prop: "active / defaultOpen", type: "boolean", text: "Le déclencheur marqué comme courant ; ouvert au premier rendu." },
      { prop: "onNavigate", type: "(href) => void", text: "Après un choix : fermer un tiroir, mesurer." },
      CLASS,
    ],
  },
  {
    slug: "flowing-menu",
    section: "navigation",
    sub: "blocs-menus",
    title: "Menu à bandes",
    lead: "Un menu en grandes bandes pleine largeur. Au survol, une bande dans la couleur du thème glisse depuis le bord par lequel le pointeur est entré, et fait défiler les mots de l'entrée ; elle repart par le bord de sortie.",
    origin: "Réécrit de zéro à partir du comportement du « flowing menu » (aucune ligne reprise) : numéros, méta en mono, filets, sans images ni dégradés.",
    usage: `import { FlowingMenu } from "@/components/dahomey/refined/flowing-menu"

<FlowingMenu
  items={[
    { label: "Projets", href: "/projets", meta: "24 réalisations", ticker: ["Identités", "Sites"] },
    { label: "Studio", href: "/studio" },
  ]}
/>`,
    a11y: [
      "Une navigation nommée (label) et une liste de vrais liens ; la bande animée est décorative (aria-hidden).",
      "Au focus clavier, la bande arrive par le haut ; elle repart quand le focus s'en va.",
      "Sous prefers-reduced-motion, la bande apparaît en fondu et le défilement reste immobile.",
    ],
    api: [
      { prop: "items", type: "{ label, href, meta?, ticker? }[]", text: "Les entrées ; ticker remplace le libellé dans la bande qui défile." },
      { prop: "label", type: "string", default: "\"Menu\"", text: "Le nom de la navigation." },
      { prop: "speed", type: "number", default: "32", text: "La vitesse du défilement, en px par seconde." },
      CLASS,
    ],
  },
  {
    slug: "back-to-top",
    section: "navigation",
    sub: "n-sommaires",
    title: "Retour en haut",
    lead: "Un bouton qui apparaît après un seuil de défilement ; son anneau se remplit avec la part de page lue et le pourcentage s'affiche au survol. Il remonte en douceur et rend le focus au début de la page.",
    origin: "Refait d'après le bouton de retour en haut d'une ancienne landing : anneau de lecture, pourcentage, focus rendu, conteneur ou fenêtre.",
    usage: `import { BackToTop } from "@/components/dahomey/refined/back-to-top"

<BackToTop focusTarget="#top" />                         // la fenêtre
<BackToTop container={ref} position="absolute" />        // un panneau qui défile`,
    a11y: [
      "Un vrai bouton nommé (« Revenir en haut ») ; caché, il est inert : ni focus ni lecture.",
      "Après la remontée, le focus va sur focusTarget (rendu focalisable si besoin) : le clavier repart du début.",
      "Sous prefers-reduced-motion, la remontée est immédiate.",
    ],
    api: [
      { prop: "threshold", type: "number", default: "480", text: "Le défilement, en px, avant que le bouton n'apparaisse." },
      { prop: "container", type: "RefObject<HTMLElement>", text: "Un élément qui défile à la place de la fenêtre." },
      { prop: "focusTarget", type: "string | RefObject<HTMLElement>", text: "Le sélecteur ou l'élément qui reçoit le focus après la remontée." },
      { prop: "position", type: "\"fixed\" | \"absolute\" | \"static\"", default: "\"fixed\"", text: "Fixé à la page, dans un conteneur positionné, ou placé par toi." },
      { prop: "label", type: "string", default: "\"Revenir en haut\"", text: "Le nom du bouton." },
      CLASS,
    ],
  },
  /* -------------------------------------------------------------- annonces */
  {
    slug: "banner",
    section: "annonces",
    sub: "r-alertes",
    title: "Bannière",
    lead: "Une bande en haut d'un site ou d'une app : un mot-étiquette, une phrase, une action, une croix. Teintée par son ton, un filet dessous. TrialBanner compte les jours d'essai, un trait par jour, et se resserre la dernière semaine.",
    origin: "Refait d'après les bannières d'essai d'une ancienne app : les aplats orange deviennent des teintes du thème, le compte de jours devient une jauge lisible.",
    usage: `import { Banner, TrialBanner } from "@/components/dahomey/refined/banner"

<Banner tag="Nouveau" action={{ label: "Voir", href: "/nouveautes" }} storageKey="annonce-12">
  Les icônes animées sont arrivées.
</Banner>

<TrialBanner endsAt={user.trialEnd} totalDays={14} href="/offres" />`,
    a11y: [
      "Une région nommée par son étiquette ; l'action est un lien ou un bouton, la croix a son nom (« Fermer l'annonce »).",
      "La jauge de jours est une progressbar avec son texte (« 9 jours d'essai utilisés sur 14 »).",
      "Le ton se mélange au texte pour garder le contraste ; jamais de couleur seule pour dire l'urgence : la phrase la dit.",
    ],
    api: [
      { prop: "tag / children", type: "string / ReactNode", text: "Le mot-étiquette et la phrase." },
      { prop: "tone", type: "\"neutral\" | \"accent\" | \"warning\" | \"danger\"", default: "\"accent\"", text: "La teinte : texte, --primary, --brand-2 ou --destructive." },
      { prop: "action", type: "{ label, href?, onClick? }", text: "Le lien ou le bouton à droite." },
      { prop: "meter", type: "{ value, max, label }", text: "Une rangée de traits sous la phrase." },
      { prop: "dismissible / storageKey / onDismiss", type: "boolean / string / () => void", text: "La croix, et la fermeture gardée dans localStorage." },
      { prop: "label", type: "string", text: "Le nom de la région ; l'étiquette par défaut. Donne un nom propre à chaque bannière d'une même page." },
      { prop: "TrialBanner", type: "{ endsAt, totalDays?, now?, href, locale? }", text: "La bannière d'essai toute faite : jours restants (un jour entamé compte), ton qui se resserre." },
      CLASS,
    ],
  },
  {
    slug: "impersonation-banner",
    section: "annonces",
    sub: "r-alertes",
    title: "Bandeau d'assistance",
    lead: "Ce que voit un administrateur qui agit à la place de quelqu'un : qui (initiales, nom, e-mail, rôle), depuis combien de temps, en lecture seule ou non, et un seul bouton pour revenir. Un filet hachuré le distingue de l'interface.",
    origin: "Refait d'après le bandeau d'impersonation de deux anciennes apps : horloge, lecture seule, bouton qui attend la fin de la sortie.",
    usage: `import { ImpersonationBanner } from "@/components/dahomey/refined/impersonation-banner"

<ImpersonationBanner
  user={{ name: "Awa Mensah", email: "awa@exemple.bj", role: "Gestionnaire" }}
  startedAt={session.startedAt}
  readOnly
  onExit={() => stopImpersonation()}
  sticky
/>`,
    a11y: [
      "Une région nommée « Session d'assistance ».",
      "L'horloge est un timer focalisable, lu en mots (« depuis 4 min 12 s ») ; ses chiffres qui changent chaque seconde ne sont pas annoncés.",
      "Le bouton de sortie reste désactivé pendant la sortie et dit « Retour… ».",
    ],
    api: [
      { prop: "user", type: "{ name, email?, role? }", text: "La personne à la place de qui on agit." },
      { prop: "startedAt", type: "Date | string | number", text: "Le début de la session." },
      { prop: "readOnly", type: "boolean", default: "false", text: "Affiche « Lecture seule »." },
      { prop: "onExit", type: "() => void | Promise<void>", text: "Termine la session ; le bouton attend la promesse." },
      { prop: "sticky", type: "boolean", default: "false", text: "Reste en haut au défilement." },
      LOCALE,
      CLASS,
    ],
  },
  /* -------------------------------------------------------------- sections */
  {
    slug: "hero-3d",
    section: "sections",
    sub: "blocs-heros",
    title: "Héros au robot 3D",
    lead: "Un héros construit autour d'un robot 3D vivant : titre, phrase, deux actions et une ligne de faits d'un côté ; de l'autre, le robot sur une scène mesurée (grille fine, réticule qui suit le pointeur avec ses coordonnées) et un contrôle pour le faire écouter, réfléchir ou parler.",
    origin: "Refait autour de bot-3d d'après le héros « robot » d'une ancienne landing : le contour lumineux et le fond en dégradé sont remplacés par une scène à filets et lignes de contrôle.",
    usage: `import { Hero3D } from "@/components/dahomey/refined/hero-3d"

<Hero3D
  eyebrow="Assistant en ligne"
  title="Un assistant qui répond pendant que tu travailles."
  action={{ label: "Essayer", href: "/essai" }}
  secondary={{ label: "Voir une démo", href: "/demo" }}
  facts={["Sans carte bancaire", "Prêt en 5 minutes"]}
  bot="capsule"
/>`,
    a11y: [
      "Un vrai h1 nommant la section ; le réticule et les coordonnées sont décoratifs.",
      "Le contrôle d'état est un radiogroup : flèches pour changer, Tab pour en sortir.",
      "Le robot est un bouton nommé (botLabel) ; une image fixe sous prefers-reduced-motion.",
    ],
    api: [
      { prop: "eyebrow / title / description", type: "string / ReactNode", text: "Le haut du texte." },
      { prop: "action / secondary", type: "{ label, href }", text: "L'action principale et le lien secondaire." },
      { prop: "facts", type: "string[]", text: "Les faits courts sous les actions." },
      { prop: "bot", type: "Bot3DKind", default: "\"capsule\"", text: "Le corps du robot (orb, cube, drone, blob, android, capsule, monitor, kinetic)." },
      { prop: "botLabel / defaultState", type: "string / état", text: "Le nom du robot ; son état de départ." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "pain-points",
    section: "sections",
    sub: "blocs-fonctionnalites",
    title: "Corvées remplacées",
    lead: "« Dites adieu à… » : le titre nomme une corvée à la fois et la barre d'un trait dessiné ; dessous, une grille à filets liste chaque corvée avec ce qui la couvre. Survoler ou focaliser une case la montre et arrête la rotation.",
    origin: "Refait d'après la section « Goodbye » d'une ancienne landing : la rature rouge devient un trait du thème, les compteurs inventés disparaissent, chaque corvée dit ce qui la couvre.",
    usage: `import { PainPoints } from "@/components/dahomey/refined/pain-points"

<PainPoints
  eyebrow="Ce qu'on remplace"
  items={[
    { pain: "la double saisie", coveredBy: "Fiche unique", icon: <Layers /> },
    { pain: "les relances oubliées", coveredBy: "Relances automatiques" },
  ]}
/>`,
    a11y: [
      "Le h2 contient toutes les corvées pour les lecteurs d'écran ; la ligne qui tourne est décorative.",
      "Chaque case se focalise au clavier : le titre suit, la rotation s'arrête.",
      PAUSE_NOTE,
      MOTION_NOTE,
    ],
    api: [
      { prop: "items", type: "{ pain, coveredBy, icon? }[]", text: "Les corvées et ce qui les couvre." },
      { prop: "lead", type: "string", default: "\"Dites adieu à\"", text: "Les mots avant la corvée." },
      { prop: "eyebrow / description", type: "string / ReactNode", text: "Le sur-titre et la phrase sous le titre." },
      { prop: "coveredLabel", type: "string", default: "\"Couvert par\"", text: "Le mot devant le module." },
      { prop: "interval", type: "number", default: "2800", text: "Le temps sur chaque corvée, en ms." },
      CLASS,
    ],
  },
  {
    slug: "cta-stages",
    section: "sections",
    sub: "blocs-appels",
    title: "Appel final à étapes",
    lead: "Le dernier appel à l'action : sur-titre, grand titre, une phrase, une action et un lien, dans un cadre à filets et coins marqués. Dessous, le parcours du client s'allume étape par étape le long d'une piste, avec un compteur.",
    origin: "Refait d'après la section de clôture d'une ancienne landing : le halo vert et la trame de points disparaissent, les étapes deviennent une piste numérotée.",
    usage: `import { CtaStages } from "@/components/dahomey/refined/cta-stages"

<CtaStages
  eyebrow="Prêt quand tu l'es"
  title="Tes prochains clients sont déjà là."
  action={{ label: "Commencer", href: "/commencer" }}
  secondary={{ label: "Lire la documentation", href: "/docs" }}
  stages={["Trouvé", "Contacté", "A répondu", "Qualifié", "Rendez-vous", "Client"]}
/>`,
    a11y: [
      "Une section nommée par son titre ; les étapes sont une liste ordonnée nommée.",
      "Le compteur et la piste sont décoratifs : la liste dit tout.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, la piste est pleine et immobile.",
    ],
    api: [
      { prop: "eyebrow / title / description", type: "string / ReactNode", text: "Le texte." },
      { prop: "action / secondary", type: "{ label, href }", text: "L'action principale et le lien." },
      { prop: "stages", type: "string[]", text: "Le parcours, trois à sept mots." },
      { prop: "stagesLabel", type: "string", default: "\"Le parcours\"", text: "Le nom de la liste." },
      { prop: "interval", type: "number", default: "1300", text: "Le temps par étape, en ms." },
      CLASS,
    ],
  },
  {
    slug: "trust-seals",
    section: "sections",
    sub: "blocs-logos",
    title: "Sceaux d'engagement",
    lead: "Une bande de sceaux ronds : des mots qui courent sur un anneau gradué, un mot court au centre, une légende dessous. Dessinés dans la couleur du texte avec un seul accent ; l'anneau tourne d'un tiers au survol.",
    origin: "Refait d'après la bande de confiance d'une ancienne landing : plus d'imitation de badges officiels, des sceaux à toi qui disent ce qui est vrai du produit.",
    usage: `import { TrustSeals } from "@/components/dahomey/refined/trust-seals"

<TrustSeals
  seals={[
    { ring: "Conçu pour le RGPD", label: "RGPD", caption: "Registre et demandes de droits intégrés.", icon: <ShieldCheck /> },
    { ring: "Données hébergées en Europe", label: "UE", caption: "Paris et Francfort.", href: "/securite" },
  ]}
/>`,
    a11y: [
      "Une liste nommée ; chaque sceau se lit par son mot central et sa légende, l'anneau de texte est décoratif.",
      "Un sceau avec href est un lien, focalisable, l'anneau tourne aussi au focus.",
      "Écris des engagements vrais, jamais une certification que tu n'as pas.",
    ],
    api: [
      { prop: "seals", type: "{ ring, label, caption, icon?, href? }[]", text: "Les sceaux, quatre par rangée à partir de 672 px." },
      { prop: "label", type: "string", default: "\"Engagements\"", text: "Le nom de la liste." },
      CLASS,
    ],
  },
  {
    slug: "orbit-showcase",
    section: "sections",
    sub: "blocs-heros",
    title: "Orbite de piliers",
    lead: "Un noyau et ce qui tourne autour : trois à six cartes rondes sur un anneau gradué qui tourne lentement, un anneau pointillé dans l'autre sens. Survoler ou focaliser une carte arrête la rotation et écrit sa description au centre.",
    origin: "Refait d'après le héros orbital d'une ancienne landing : graduations, contre-rotation qui garde les cartes droites, description au centre.",
    usage: `import { OrbitShowcase } from "@/components/dahomey/refined/orbit-showcase"

<OrbitShowcase
  core={<Logo />}
  coreLabel="Survole un pilier."
  items={[{ label: "Bouger", description: "Une activité courte chaque jour.", icon: <Sparkles />, href: "/bouger" }]}
/>`,
    a11y: [
      "Les cartes sont des liens (ou des éléments focalisables) avec leur nom et leur description pour les lecteurs d'écran.",
      "Le centre est une région polie : il dit la carte choisie.",
      PAUSE_NOTE,
      MOTION_NOTE,
    ],
    api: [
      { prop: "core", type: "ReactNode", text: "Le centre : une marque, un logo." },
      { prop: "coreLabel", type: "string", text: "Les mots sous le centre quand rien n'est choisi." },
      { prop: "items", type: "{ label, description, icon, href? }[]", text: "Les cartes, trois à six." },
      { prop: "period", type: "number", default: "60", text: "Les secondes d'un tour." },
      CLASS,
    ],
  },
  /* ------------------------------------------------------------- affichage */
  {
    slug: "live-card",
    section: "affichage",
    sub: "a-maquettes",
    title: "Carte en direct",
    lead: "Une petite carte pour un héros : point en direct, une entrée à la fois (feuillet d'agenda, titre, statut à la rosette, personne). Elle passe à la suivante en remplissant une barre segmentée, ses lignes arrivant une à une.",
    origin: "Refait d'après la carte « Next meeting » d'une ancienne landing : le verre dépoli devient une surface pleine à coins marqués, une pause est ajoutée.",
    usage: `import { LiveCard } from "@/components/dahomey/refined/live-card"

<LiveCard
  label="Prochain rendez-vous"
  tag="Démo"
  entries={[{ day: "Mar.", time: "10:30", title: "Coopérative Agbo", status: "Réservé par ton assistant", person: "Koffi Agbodjan" }]}
/>`,
    a11y: [
      "Un bouton pause (aria-pressed) arrête le défilement ; le survol et le focus le suspendent aussi.",
      "L'entrée affichée est écrite en entier pour les lecteurs d'écran, sans annonce à chaque tour.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, la première entrée reste, immobile.",
    ],
    api: [
      { prop: "label / tag", type: "string", text: "Le titre de la carte et son étiquette." },
      { prop: "entries", type: "{ day, time, title, status, person, role? }[]", text: "Les entrées." },
      { prop: "interval", type: "number", default: "6000", text: "Le temps par entrée, en ms." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "page-glyph",
    section: "affichage",
    sub: "a-icones",
    title: "Glyphe de page",
    lead: "L'icône d'une page sur une tuile teintée de la couleur de sa section, répétée là où la page parle d'elle-même : près du titre, en tête d'une fenêtre, au-dessus d'un état vide. À l'apparition, quatre coins se resserrent et l'icône joue son geste.",
    origin: "Refait d'après le glyphe de page d'une ancienne app : le halo lumineux devient une teinte et un filet, les coins marqués remplacent la lueur.",
    usage: `import { PageGlyph, type GlyphHandle } from "@/components/dahomey/refined/page-glyph"
import { KanbanIcon } from "@/components/dahomey/animated-icon/kanban"

const play = useRef<GlyphHandle>(null)
<PageGlyph icon={<KanbanIcon ref={play} trigger="manual" />} play={play} tone="primary" size={40} />`,
    a11y: [
      "Décoratif par défaut (aria-hidden) ; avec label, c'est une image nommée.",
      "La tuile ne grandit jamais ; l'icône joue une fois à l'apparition et au survol, jamais en boucle.",
      "Sous prefers-reduced-motion, les coins sont en place et l'icône animée reste immobile.",
    ],
    api: [
      { prop: "icon", type: "ReactNode", text: "L'icône ; une icône animée Dahomey peut jouer son geste." },
      { prop: "play", type: "RefObject<{ start, stop }>", text: "La poignée de l'icône, pour la jouer à l'apparition et au survol." },
      { prop: "tone", type: "\"primary\" | \"brand-2\" | \"brand-3\" | \"neutral\"", default: "\"primary\"", text: "La couleur de la section." },
      { prop: "size", type: "number", default: "40", text: "La taille de la tuile, en px ; l'icône en prend la moitié." },
      { prop: "label", type: "string", text: "Le nom, si le glyphe n'est pas décoratif." },
      CLASS,
    ],
  },
  {
    slug: "step-list",
    section: "affichage",
    sub: "a-listes",
    title: "Étapes qui se retournent",
    lead: "Une liste d'étapes numérotées dont les lignes se retournent dans la couleur du thème : un aplat glisse depuis la gauche au survol et au focus, et reste sur l'étape choisie, dont la description s'ouvre.",
    origin: "Refait d'après la liste d'étapes d'une ancienne landing, qui s'inversait en vert vif : aplat du thème, balayage, description repliable, clavier.",
    usage: `import { StepList } from "@/components/dahomey/refined/step-list"

<StepList
  items={[
    { title: "Déclarer le registre", description: "Une ligne dans components.json.", meta: "1 min" },
    { title: "Installer un élément", meta: "30 s" },
  ]}
/>`,
    a11y: [
      "Une liste ordonnée nommée ; chaque ligne est un bouton, l'étape choisie porte aria-current=\"step\".",
      "Flèches haut et bas, Début et Fin passent d'une ligne à l'autre ; Entrée ou Espace choisit.",
      "Sous prefers-reduced-motion, l'aplat apparaît sans balayage.",
    ],
    api: [
      { prop: "items", type: "{ title, description?, meta? }[]", text: "Les étapes." },
      { prop: "value / defaultValue / onValueChange", type: "number", text: "L'étape choisie, contrôlée ou non." },
      { prop: "label", type: "string", default: "\"Étapes\"", text: "Le nom de la liste." },
      CLASS,
    ],
  },
  /* ------------------------------------------------------------- maquettes */
  {
    slug: "mockup-pipeline",
    section: "maquettes",
    sub: "a-maquettes",
    title: "Maquette : pipeline de ventes",
    lead: "Une maquette produit qui joue seule : à chaque pas, une affaire passe à la colonne suivante en glissant, les totaux suivent, la dernière colonne marque ses affaires de la rosette. Le script boucle.",
    origin: "Refait de façon générique d'après les vingt maquettes animées d'une ancienne landing : textes lisibles, données en props, cadre commun qui se met à l'échelle.",
    usage: `import { MockupPipeline } from "@/components/dahomey/refined/mockup-pipeline"

<MockupPipeline
  stages={[{ id: "lead", title: "À traiter" }, { id: "won", title: "Gagnée" }]}
  deals={[{ id: "a", name: "Coopérative Agbo", amount: 420000, stage: "lead" }]}
  moves={[{ id: "a", to: "won" }]}
/>`,
    a11y: [
      "La maquette est une image nommée (label) : son contenu animé n'est pas lu.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, elle montre la fin du script, immobile.",
    ],
    api: [
      { prop: "stages", type: "{ id, title }[]", text: "Les colonnes ; la dernière est « gagnée »." },
      { prop: "deals", type: "{ id, name, amount, stage, owner? }[]", text: "Les affaires au départ ; amount en unités mineures." },
      { prop: "moves", type: "{ id, to }[]", text: "Le script : chaque pas déplace une affaire." },
      { prop: "currency / locale", type: "string", default: "\"EUR\" / \"fr-FR\"", text: "Le format des montants." },
      { prop: "interval", type: "number", default: "1900", text: "Le temps par pas, en ms." },
      { prop: "path / label / status / title / countLabel", type: "…", text: "Le chemin dans la barre, le nom pour les lecteurs d'écran, le mot de statut, les textes." },
      CLASS,
    ],
  },
  {
    slug: "mockup-invoice",
    section: "maquettes",
    sub: "a-maquettes",
    title: "Maquette : facture",
    lead: "Une facture qui s'écrit : ses lignes arrivent une à une pendant que le total monte, puis elle est envoyée, puis payée (le statut passe à la rosette), et tout recommence.",
    origin: "Refait de façon générique d'après la maquette de facturation d'une ancienne landing : document lisible, statut qui change, montants exacts.",
    usage: `import { MockupInvoice } from "@/components/dahomey/refined/mockup-invoice"

<MockupInvoice
  number="F-2026-042"
  client={{ name: "Coopérative Agbo", address: "Lot 12, Cotonou" }}
  lines={[{ label: "Atelier de cadrage", quantity: 2, unit: 90000 }]}
/>`,
    a11y: [
      "La maquette est une image nommée : son contenu animé n'est pas lu.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, elle montre la facture payée, immobile.",
    ],
    api: [
      { prop: "number / client", type: "string / { name, address? }", text: "Le numéro et le client." },
      { prop: "lines", type: "{ label, quantity, unit }[]", text: "Les lignes ; unit en unités mineures." },
      { prop: "currency", type: "string", default: "\"EUR\"", text: "La devise." },
      { prop: "interval", type: "number", default: "1500", text: "Le temps par pas, en ms." },
      { prop: "path / label / status", type: "…", text: "Le chemin, le nom pour les lecteurs d'écran, le mot de statut." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "mockup-workflow",
    section: "maquettes",
    sub: "a-maquettes",
    title: "Maquette : automatisation",
    lead: "Une automatisation qui s'exécute : une colonne de nœuds reliés par un filet que parcourt une impulsion ; chaque nœud s'allume, gagne la rosette et écrit sa ligne au journal. La fin est tamponnée, puis la suivante démarre.",
    origin: "Refait de façon générique d'après la maquette d'automatisations d'une ancienne landing : un seul parcours lisible et son journal.",
    usage: `import { MockupWorkflow } from "@/components/dahomey/refined/mockup-workflow"

<MockupWorkflow
  name="Relance d'une facture impayée"
  nodes={[{ kind: "Déclencheur", title: "Échéance dépassée", detail: "Chaque matin à 8 h", log: "F-2026-038 en retard" }]}
/>`,
    a11y: [
      "La maquette est une image nommée : son contenu animé n'est pas lu.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, elle montre une exécution finie, immobile.",
    ],
    api: [
      { prop: "name", type: "string", text: "Le nom de l'automatisation." },
      { prop: "nodes", type: "{ kind, title, detail, log }[]", text: "Les nœuds, dans l'ordre." },
      { prop: "interval", type: "number", default: "1300", text: "Le temps par nœud, en ms." },
      { prop: "runLabel / logTitle", type: "(run, seconds) => string / string", text: "Le tampon de fin et le titre du journal." },
      { prop: "path / label / status", type: "…", text: "Le chemin, le nom pour les lecteurs d'écran, le mot de statut." },
      CLASS,
    ],
  },
  ...SCREEN_ITEMS,
];

REFINED_ITEMS.push(...REFINED_ITEMS_2);
/* Lot 17, first part. */
for (const s of LOT17_1_SECTIONS) if (!REFINED_SECTIONS.some((x) => x.id === s.id)) REFINED_SECTIONS.push(s);
REFINED_ITEMS.push(...LOT17_1_ITEMS);
/* Lot 17, third part. */
for (const s of LOT17_3_SECTIONS) if (!REFINED_SECTIONS.some((x) => x.id === s.id)) REFINED_SECTIONS.push(s);
REFINED_ITEMS.push(...LOT17_3_ITEMS);

export const REFINED_COUNT = REFINED_ITEMS.length;

export const refinedHref = (slug: string) => `/vitrine/${slug}`;

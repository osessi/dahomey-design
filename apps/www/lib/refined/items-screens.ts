/*
 * The details and app screens of the showcase family (sections « Détails et contenus » and
 * « Écrans d'app »): same shape as REFINED_ITEMS, which spreads this list at its end. Kept in
 * its own file so the family can grow from several branches without touching the same lines.
 */
import type { ItemProp } from "@/components/site/item-docs";
import type { RefinedItem } from "./items";

const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes ajoutées au conteneur." };
const LOCALE: ItemProp = { prop: "locale", type: '"fr" | "en"', default: '"fr"', text: "La langue des textes intégrés." };
const PAUSE_NOTE = "L'animation s'arrête hors de l'écran et dans un onglet caché.";

/** The live demos of the two sections on the catalogue page, and their hints. */
export const SCREEN_SHOWCASE: Record<string, { slugs: string[]; hint: string }> = {
  details: {
    slugs: ["entry-card", "download-progress", "empty-state"],
    hint: "Cherche « filet » ou « chasse » sans accent, mets un téléchargement en pause, survole une figure : tout se règle au clavier aussi.",
  },
  ecrans: {
    slugs: ["trace-player", "workflow-builder", "mrr-chart"],
    hint: "Des écrans d'application complets, données en props : fais glisser la tête de lecture, parcours les mois aux flèches.",
  },
};

export const SCREEN_ITEMS: RefinedItem[] = [
  /* --------------------------------------------------------------- details */
  {
    slug: "new-badge",
    section: "details",
    sub: "r-badges",
    title: "Badge « Nouveau » qui expire",
    lead: "Une pastille « Nouveau » qui se retire seule à la date donnée : une fonction cesse de se dire nouvelle sans nouvelle mise en ligne. Un court trait fait le tour de son filet, sans lueur.",
    origin: "Refait d'après le badge « Nouveau » d'une ancienne barre latérale : la bordure lumineuse devient un trait qui court sur un filet, la date limite reste.",
    usage: `import { NewBadge } from "@/components/dahomey/refined/new-badge"

<a href="/agenda">Agenda <NewBadge until="2027-01-31" /></a>
<NewBadge until={feature.newUntil} tone="neutral" size="xs">Bêta</NewBadge>`,
    a11y: [
      "Un simple texte lu avec son lien ou sa ligne ; label donne un nom plus précis si le mot seul ne suffit pas.",
      "Le trait est dessiné en SVG caché aux lecteurs d'écran.",
      "Sous prefers-reduced-motion, le trait reste immobile dans un coin.",
      "La date est lue après le montage : une page construite à l'avance ne garde pas un badge périmé.",
    ],
    api: [
      { prop: "until", type: "Date | string | number", text: "Le moment où le badge disparaît." },
      { prop: "now", type: "Date | string | number", text: "L'heure courante, pour tester ou figer une démo." },
      { prop: "children", type: "ReactNode", default: '"Nouveau"', text: "Le mot affiché." },
      { prop: "tone / size", type: '"primary" | "neutral" / "xs" | "sm"', default: '"primary" / "sm"', text: "La teinte et la taille." },
      { prop: "label", type: "string", text: "Un nom accessible plus précis." },
      CLASS,
    ],
  },
  {
    slug: "outline-text",
    section: "details",
    sub: "an-texte",
    title: "Texte en contour qui s'encre",
    lead: "Un grand titre tracé en contour qui se remplit d'encre de gauche à droite : une fois à son entrée dans l'écran, au rythme du défilement, ou sous le pointeur et le focus de son lien.",
    origin: "Refait d'après le texte en contour et le texte qui apparaît à l'entrée d'une ancienne landing : réunis en un seul composant à trois modes.",
    usage: `import { OutlineText } from "@/components/dahomey/refined/outline-text"

<OutlineText as="h2" className="text-7xl">Le geste juste</OutlineText>
<OutlineText fill="scroll" className="text-8xl">Abomey</OutlineText>
<a href="/projets"><OutlineText fill="hover">Projets</OutlineText></a>`,
    a11y: [
      "Le texte lu est le vrai texte, sélectionnable ; la copie remplie posée dessus est cachée aux lecteurs d'écran.",
      "En mode hover, le focus clavier du lien qui l'entoure remplit aussi le texte.",
      "Sous prefers-reduced-motion, le texte s'affiche rempli, immobile.",
    ],
    api: [
      { prop: "children", type: "string", text: "Une ligne courte." },
      { prop: "as", type: '"h1" | "h2" | "h3" | "p" | "span"', default: '"p"', text: "La balise rendue." },
      { prop: "fill", type: '"view" | "scroll" | "hover" | "none"', default: '"view"', text: "Comment l'encre arrive." },
      { prop: "stroke / ink", type: "number / string", default: '1.5 / "var(--foreground)"', text: "L'épaisseur du contour et la couleur." },
      { prop: "delay", type: "number", default: "0", text: "Le délai avant le remplissage, en ms, pour décaler plusieurs lignes." },
      CLASS,
    ],
  },
  {
    slug: "download-progress",
    section: "details",
    sub: "r-progression",
    title: "Téléchargements",
    lead: "Une liste de téléchargements : tuile de fichier, nom, jauge de 32 cellules qui se remplit, octets, débit et temps restant en mono, et les actions de l'état (pause, reprise, annulation, nouvel essai, ouvrir). Terminé, il gagne la rosette.",
    origin: "Refait d'après le motif DownloadProgress d'une ancienne bibliothèque interne : états complets, formats français, jauge en lignes de contrôle.",
    usage: `import { DownloadProgress } from "@/components/dahomey/refined/download-progress"

<DownloadProgress
  items={[{ id: "1", name: "rapport-annuel.pdf", size: 48_200_000, received: 12_400_000, rate: 2_100_000, state: "running" }]}
  onPause={pause}
  onResume={resume}
  onCancel={cancel}
  onRetry={retry}
  onOpen={open}
/>`,
    a11y: [
      "Chaque jauge est une progressbar nommée par le fichier, avec sa valeur en pourcentage.",
      "Chaque bouton dit son action et son fichier (« Mettre en pause : rapport-annuel.pdf »).",
      "Un téléchargement fini ou en échec est annoncé une fois, poliment.",
    ],
    api: [
      {
        prop: "items",
        type: "{ id, name, size, received, rate?, state, kind?, error? }[]",
        text: "Les téléchargements ; state vaut queued, running, paused, done ou failed. Octets et octets par seconde.",
      },
      { prop: "onPause / onResume / onCancel / onRetry / onOpen", type: "(id) => void", text: "Les actions ; un bouton n'apparaît que si son rappel est donné." },
      { prop: "label", type: "string", default: '"Téléchargements"', text: "Le nom de la liste." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "empty-state",
    section: "details",
    sub: "r-vides",
    title: "État vide illustré",
    lead: "Un état vide dessiné avec une figure isométrique Dahomey : la figure, un titre qui dit ce qui manque, une ligne qui dit quoi faire, deux actions au plus et un raccourci. Empilé pour une page, côte à côte pour une liste.",
    origin: "Refait avec nos figures isométriques à partir de l'idée des états vides illustrés d'un outil de gestion de projet (aucun de ses dessins repris).",
    usage: `import { EmptyState } from "@/components/dahomey/refined/empty-state"
import folder from "@/components/dahomey/isometric/figures/folder"

<EmptyState
  figure={folder}
  title="Aucun document pour l'instant"
  description="Dépose tes premiers fichiers ou crée un dossier."
  primary={{ label: "Nouveau dossier", onClick: create }}
  shortcut="N"
/>`,
    a11y: [
      "Une section dont le titre porte le sens ; la figure est décorative et cachée.",
      "Les actions sont de vrais liens ou boutons ; le raccourci est un kbd lu avec l'action.",
      "La figure répond au pointeur, et reste immobile sous prefers-reduced-motion.",
    ],
    api: [
      { prop: "figure", type: "Figure", text: "Une figure isométrique de la collection (tout élément iso-*)." },
      { prop: "title / description", type: "string / ReactNode", text: "Ce qui manque, et quoi faire." },
      { prop: "primary / secondary", type: "{ label, href?, onClick? }", text: "Les deux actions." },
      { prop: "shortcut", type: "string", text: "La touche qui lance l'action principale ailleurs dans ton app." },
      { prop: "layout / size", type: '"stacked" | "inline" / "sm" | "md"', default: '"stacked" / "md"', text: "Empilé ou côte à côte ; compact pour une carte." },
      { prop: "as", type: '"h2" | "h3" | "h4"', default: '"h3"', text: "Le niveau du titre." },
      CLASS,
    ],
  },
  {
    slug: "chip-diagram",
    section: "details",
    sub: "il-diagrammes",
    title: "Schéma en circuit",
    lead: "Une architecture dessinée comme un circuit : une puce au centre avec ses broches, les sources d'un côté, les destinations de l'autre, reliées par des pistes à coudes arrondis que parcourent des impulsions. En travers sur un conteneur large, de haut en bas sur un étroit.",
    origin:
      "Dessiné de zéro d'après l'idée d'un schéma « puce et faisceaux » d'une ancienne landing, dont la source tierce n'avait pas de licence vérifiable : rien n'en est repris.",
    usage: `import { ChipDiagram } from "@/components/dahomey/refined/chip-diagram"

<ChipDiagram
  chip="Moteur"
  caption="v2 · 12 ms"
  inputs={["Formulaires", "Agenda", "Paiements"]}
  outputs={["Factures", "Relances", "Tableau de bord"]}
  label="Le moteur reçoit les formulaires, l'agenda et les paiements, et produit factures, relances et tableau de bord."
/>`,
    a11y: [
      "Le dessin est une image nommée par label ; une légende cachée liste les liaisons dans l'ordre.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, les pistes restent sans impulsions.",
    ],
    api: [
      { prop: "chip / caption", type: "string", text: "Le nom sur la puce et sa ligne en mono." },
      { prop: "inputs / outputs", type: "string[]", text: "Les modules de chaque côté, trois à cinq libellés courts." },
      { prop: "label", type: "string", text: "Le nom accessible du schéma." },
      { prop: "period", type: "number", default: "2600", text: "La durée d'un cycle d'impulsions, en ms." },
      CLASS,
    ],
  },
  {
    slug: "entry-card",
    section: "details",
    sub: "a-cartes",
    title: "Fiche de mot et recherche",
    lead: "Une fiche de dictionnaire ou de glossaire (le mot en grand, la prononciation, la classe, les sens numérotés avec exemples, l'origine, les mots liés) et son champ de recherche qui attend la fin de la frappe, ignore les accents et surligne la correspondance.",
    origin: "Refait d'après la fiche de mot animée et la recherche d'un ancien lexique : combobox complet, classement par début de mot, fiche qui monte à chaque changement.",
    usage: `import { EntryCard, EntrySearch } from "@/components/dahomey/refined/entry-card"

const [id, setId] = React.useState(entries[0].id)
<EntrySearch entries={entries} onSelect={setId} />
<EntryCard entry={entries.find((e) => e.id === id)!} entries={entries} onSelect={setId} focusOnChange />`,
    a11y: [
      "La recherche est un combobox : flèches pour parcourir, Entrée pour choisir, Échap ferme puis efface.",
      "Le nombre de résultats (ou leur absence) est annoncé quand la recherche part, pas à chaque touche.",
      "La fiche est un article nommé par le mot ; avec focusOnChange, le focus va sur le mot choisi depuis « Voir aussi ».",
      "Sous prefers-reduced-motion, la fiche change sans monter.",
    ],
    api: [
      { prop: "EntryCard.entry", type: "{ id, term, pronunciation?, kind?, senses, related?, origin? }", text: "La fiche ; senses a text, example et note." },
      { prop: "EntryCard.entries / onSelect / focusOnChange", type: "Entry[] / (id) => void / boolean", text: "Pour nommer et ouvrir les mots liés." },
      { prop: "EntrySearch.entries / onSelect", type: "Entry[] / (id) => void", text: "Où chercher, et le choix." },
      { prop: "EntrySearch.debounce / limit", type: "number", default: "200 / 8", text: "L'attente après la frappe, en ms, et le nombre de résultats." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "stories",
    section: "details",
    sub: "m-carrousels",
    title: "Stories",
    lead: "Un lecteur de stories pour le web : photos plein cadre en 9:16, une barre par image qui se remplit, l'auteur et l'heure en haut. Toucher à droite avance, à gauche recule, appuyer longtemps met en pause, glisser vers le bas ferme. Et la rangée d'anneaux pour les ouvrir.",
    origin: "Refait pour le web d'après le lecteur de stories d'une ancienne app mobile : mêmes gestes, plus le clavier et le repos en onglet caché.",
    usage: `import { StoryTray, StoryViewer } from "@/components/dahomey/refined/stories"

<StoryTray stories={stories} seen={seen} onOpen={setOpen} />
{open !== null ? <StoryViewer stories={stories} initialStory={open} onClose={() => setOpen(null)} /> : null}`,
    a11y: [
      "Le lecteur est un groupe focalisable nommé par l'auteur et la position (« Awa, 2 sur 4 ») ; chaque photo a son texte alternatif.",
      "Flèches gauche et droite, Espace pour la pause, Échap pour fermer ; des boutons visibles font la même chose.",
      "Sous prefers-reduced-motion, rien ne défile seul : les flèches avancent.",
      "La lecture s'arrête dans un onglet caché.",
    ],
    api: [
      { prop: "stories", type: "{ id, author, time?, avatar?, slides: { src, alt, caption?, duration? }[] }[]", text: "Les stories ; duration en ms (5000 par défaut)." },
      { prop: "StoryViewer.initialStory / onClose / onSeen", type: "number / () => void / (id, slide) => void", text: "Où commencer, fermer, noter ce qui est vu." },
      { prop: "StoryTray.seen / onOpen", type: "Record<id, number> / (index) => void", text: "Le nombre d'images vues par story, et l'ouverture." },
      LOCALE,
      CLASS,
    ],
  },
  /* ---------------------------------------------------------------- écrans */
  {
    slug: "trace-player",
    section: "ecrans",
    sub: "ia-raisonnement",
    title: "Lecteur de trace d'agent",
    lead: "Rejoue l'exécution d'un agent : chaque étape sur sa ligne (modèle, outil, recherche, contrôle, réponse) avec sa barre sur un axe de temps commun, et une tête de lecture qui balaie le tout. L'étape en cours montre ce qui est entré et ce qui est sorti.",
    origin: "Refait d'après le lecteur de traces des anciennes sections « orchestration » d'un site : un seul composant, données en props, à vitesse réelle ou accélérée.",
    usage: `import { TracePlayer } from "@/components/dahomey/refined/trace-player"

<TracePlayer
  title="Répondre à une demande de devis"
  steps={[
    { id: "1", kind: "model", title: "Comprendre la demande", start: 0, duration: 820, tokens: 1240 },
    { id: "2", kind: "tool", title: "Lire le catalogue", detail: "catalogue.search", start: 820, duration: 460, depth: 1 },
  ]}
/>`,
    a11y: [
      "La position est un curseur natif (flèches, Page, Début, Fin) qui dit le temps en mots ; Espace lit et met en pause.",
      "Chaque étape est un bouton qui l'ouvre et y place la tête de lecture ; son état (en attente, en cours, terminé, échec) est lu.",
      "Le panneau de l'étape est annoncé quand la lecture est arrêtée, pas pendant qu'elle défile.",
      `${PAUSE_NOTE} Sous prefers-reduced-motion, l'exécution s'affiche finie et rien ne se lit seul.`,
    ],
    api: [
      {
        prop: "steps",
        type: "{ id, kind, title, start, duration, detail?, input?, output?, depth?, tokens?, failed? }[]",
        text: "Les étapes ; start et duration en ms depuis le début.",
      },
      { prop: "speed", type: "number", default: "1", text: "La vitesse de lecture." },
      { prop: "autoPlay", type: "boolean", default: "true", text: "Lire dès l'arrivée à l'écran." },
      { prop: "title", type: "string", text: "Le nom de l'exécution." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "mrr-chart",
    section: "ecrans",
    sub: "g-composes",
    title: "Courbe de MRR",
    lead: "Le revenu mensuel récurrent d'une offre par abonnement et ce qui l'a fait bouger : la courbe mois par mois, et sous elle les mouvements en barres, nouveaux et hausses vers le haut, baisses et départs vers le bas. L'en-tête suit le mois choisi.",
    origin: "Refait d'après la courbe de MRR d'une ancienne console d'administration : sans bibliothèque de graphiques, mouvements décomposés, clavier.",
    usage: `import { MrrChart } from "@/components/dahomey/refined/mrr-chart"

<MrrChart
  start={1_240_000}
  months={[{ month: "Janv.", added: 180_000, expansion: 42_000, contraction: 12_000, churned: 38_000 }]}
/>`,
    a11y: [
      "Le graphique est un groupe focalisable : flèches gauche et droite, Début et Fin choisissent un mois.",
      "Les chiffres du mois choisi sont du vrai texte, annoncés poliment quand ils changent.",
      "Les couleurs ont toujours leur libellé : nouveaux, hausses, baisses, départs.",
    ],
    api: [
      { prop: "start", type: "number", text: "Le MRR avant le premier mois, en unités mineures." },
      { prop: "months", type: "{ month, added, expansion, contraction, churned }[]", text: "Les mouvements de chaque mois, en unités mineures." },
      { prop: "currency", type: "string", default: '"EUR"', text: "La devise." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "trial-extension",
    section: "ecrans",
    sub: "co-abonnements",
    title: "Prolongation d'essai",
    lead: "La carte d'administration qui prolonge l'essai d'un compte : la date de fin et la jauge des jours restants, un choix de 7, 14 ou 30 jours, un motif gardé dans l'historique, et la nouvelle date avant de confirmer.",
    origin: "Refait d'après la prolongation d'essai d'une ancienne console d'administration : plafond de jours, historique, annulation.",
    usage: `import { TrialExtension } from "@/components/dahomey/refined/trial-extension"

<TrialExtension
  account="Atelier Nima"
  plan="Essai · Offre Équipe"
  endsAt={account.trialEnd}
  maxExtraDays={30}
  history={[{ days: 7, reason: "Démo reportée", at: "2 déc.", by: "Inès" }]}
  onExtend={({ days, reason }) => extendTrial(account.id, days, reason)}
/>`,
    a11y: [
      "Le choix de durée est un radiogroup : flèches pour changer, les durées au-delà du plafond sont sautées et marquées aria-disabled.",
      "Le motif est un champ étiqueté ; la nouvelle date se lit avant le bouton.",
      "La confirmation est un statut annoncé, avec un bouton pour revenir.",
    ],
    api: [
      { prop: "account / plan", type: "string", text: "Le compte et son offre." },
      { prop: "endsAt / totalDays / now", type: "Date | string | number / number / Date", text: "La fin de l'essai, sa durée (pour la jauge), l'heure courante." },
      { prop: "options", type: "number[]", default: "[7, 14, 30]", text: "Les durées proposées." },
      { prop: "history / maxExtraDays", type: "{ days, reason, at, by? }[] / number", text: "Les prolongations passées et le plafond total." },
      { prop: "onExtend", type: "({ days, reason, endsAt }) => void", text: "La prolongation confirmée." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "progress-report",
    section: "ecrans",
    sub: "col-education",
    title: "Bulletin de progression",
    lead: "Le bulletin d'un élève, à lire à l'écran et à imprimer : la moyenne générale et son écart, une ligne par matière (note, moyenne de classe en repère, petite courbe des périodes, appréciation), les points forts et à travailler, l'assiduité et le mot du professeur principal.",
    origin: "Refait d'après le bulletin de progression d'une ancienne app de soutien scolaire : sans bibliothèque de graphiques, en vrai tableau, imprimable.",
    usage: `import { ProgressReport } from "@/components/dahomey/refined/progress-report"

<ProgressReport
  pupil="Awa Mensah"
  group="4e B"
  period="2e trimestre 2026-2027"
  subjects={[{ name: "Mathématiques", scores: [12.5, 14], average: 11.8, comment: "Des progrès nets en géométrie." }]}
  attendance={{ absences: 0, late: 1 }}
/>`,
    a11y: [
      "Les matières sont un vrai tableau : en-têtes de colonnes, nom de matière en en-tête de ligne.",
      "L'évolution est dite en mots (en hausse, en baisse, stable) ; les barres et courbes sont décoratives.",
      "Les jauges de compétences ont toujours leur pourcentage écrit.",
    ],
    api: [
      { prop: "pupil / group / period", type: "string", text: "L'élève, sa classe et la période." },
      { prop: "subjects", type: "{ name, scores, average?, skills?, comment? }[]", text: "Les matières ; scores du plus ancien au plus récent, skills de 0 à 1." },
      { prop: "scale", type: "number", default: "20", text: "Le barème." },
      { prop: "attendance", type: "{ absences, late? }", text: "L'assiduité." },
      { prop: "note / signedBy", type: "string", text: "Le mot du professeur principal et sa signature." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "rooming-board",
    section: "ecrans",
    sub: "col-projets",
    title: "Répartition des chambres",
    lead: "La répartition des chambres d'un voyage ou d'un séminaire : les personnes à loger d'un côté, les chambres avec un emplacement par lit de l'autre. Choisis une personne puis « Placer ici », ou glisse son nom sur une chambre ; une chambre pleine refuse.",
    origin:
      "Refait d'après la gestion des chambres d'une ancienne app de missions à l'étranger : choisir puis placer au clavier, glisser au pointeur, compteur de personnes logées.",
    usage: `import { RoomingBoard } from "@/components/dahomey/refined/rooming-board"

<RoomingBoard
  guests={[{ id: "g1", name: "Awa Mensah", group: "Délégation de Lomé" }]}
  rooms={[{ id: "r101", name: "Chambre 101", beds: 2, where: "Rez-de-chaussée" }]}
  value={rooming}
  onValueChange={setRooming}
/>`,
    a11y: [
      "Choisir une personne est un bouton à bascule (aria-pressed) ; chaque chambre offre alors « Placer ici », ou dit qu'elle est complète.",
      "Le glisser-déposer n'est qu'un raccourci : tout se fait au clavier.",
      "Chaque placement et chaque retrait est annoncé (« Awa Mensah placée dans Chambre 201 »).",
    ],
    api: [
      { prop: "guests", type: "{ id, name, group?, note? }[]", text: "Les personnes à loger." },
      { prop: "rooms", type: "{ id, name, beds, where? }[]", text: "Les chambres et leur nombre de lits." },
      { prop: "value / defaultValue / onValueChange", type: "Record<roomId, guestId[]>", text: "La répartition, contrôlée ou non." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "transfer-board",
    section: "ecrans",
    sub: "col-projets",
    title: "Navettes d'arrivée",
    lead: "Les navettes d'un aéroport ou d'une gare calculées à partir des arrivées : chacune attend au plus le temps choisi et prend au plus ses places. Une ligne de la journée montre arrivées et navettes, la liste donne l'heure, les passagers et les vols.",
    origin: "Refait d'après les transferts d'une ancienne app de missions : le regroupement devient une fonction pure et testée, réglable en direct.",
    usage: `import { TransferBoard } from "@/components/dahomey/refined/transfer-board"

<TransferBoard
  place="Aéroport de Cotonou"
  arrivals={[{ id: "a1", name: "Fatou Diallo", at: 7 * 60 + 10, flight: "HF 512" }]}
  defaultWait={40}
  defaultSeats={8}
/>`,
    a11y: [
      "L'attente et les places sont deux radiogroups : flèches pour changer, le plan se recalcule.",
      "La ligne de la journée est décorative ; la liste ordonnée des navettes porte toute l'information.",
      "Les heures sont en mono à chiffres tabulaires, lues telles quelles.",
    ],
    api: [
      { prop: "arrivals", type: "{ id, name, at, flight? }[]", text: "Les arrivées ; at en minutes après minuit." },
      { prop: "place", type: "string", text: "Le lieu de prise en charge." },
      { prop: "waits / defaultWait", type: "number[] / number", default: "[20, 40, 60] / 40", text: "Les attentes proposées, en minutes." },
      { prop: "seatOptions / defaultSeats", type: "number[] / number", default: "[4, 8, 14] / 8", text: "Les tailles de navette." },
      { prop: "from / to", type: "number", default: "360 / 1440", text: "L'étendue de la ligne de la journée, en minutes." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "message-templates",
    section: "ecrans",
    sub: "col-messagerie",
    title: "Modèles de messages",
    lead: "Les modèles d'e-mails et de SMS d'un back-office : la liste d'un côté, l'éditeur de l'autre. Les variables {{comme_ceci}} s'insèrent au curseur, sont vérifiées et remplies d'exemples dans un aperçu en direct ; un SMS compte ses caractères et ses parties.",
    origin: "Refait d'après la gestion des messages types d'un ancien back-office : insertion au curseur, variable inconnue signalée, aperçu fidèle.",
    usage: `import { MessageTemplates } from "@/components/dahomey/refined/message-templates"

<MessageTemplates
  templates={templates}
  onChange={setTemplates}
  variables={[{ key: "prenom", label: "Prénom", sample: "Awa" }]}
/>`,
    a11y: [
      "La liste est une navigation de boutons ; le modèle ouvert porte aria-current.",
      "Le canal est un radiogroup ; les champs ont leur étiquette.",
      "Une variable inconnue est signalée par une alerte écrite, pas seulement par la couleur.",
    ],
    api: [
      {
        prop: "templates / onChange",
        type: "{ id, name, channel, subject?, body, updated? }[] / (templates) => void",
        text: "Les modèles, contrôlés ; channel vaut email ou sms.",
      },
      { prop: "variables", type: "{ key, label, sample }[]", text: "Les variables connues et leur valeur d'exemple." },
      { prop: "defaultSelected", type: "string", text: "Le modèle ouvert au départ." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "email-composer",
    section: "ecrans",
    sub: "col-messagerie",
    title: "Composeur d'e-mail",
    lead: "Un composeur d'e-mail pour une app qui écrit à ses clients : destinataires en pastilles vérifiées, Cc à la demande, modèle qui remplit l'objet et le message avec les valeurs du contact, pièces jointes, envoi immédiat ou programmé. Et l'historique des envois, jusqu'au lien ouvert.",
    origin: "Refait d'après la page de composition d'e-mail d'une ancienne app (un seul fichier de près de 1 500 lignes) : découpé en deux composants, données et envoi en props.",
    usage: `import { EmailComposer, EmailHistory } from "@/components/dahomey/refined/email-composer"

<EmailComposer
  defaultTo={[contact.email]}
  templates={templates}
  values={{ prenom: contact.firstName }}
  onSend={(mail) => api.send(mail)}
/>
<EmailHistory items={sent} />`,
    a11y: [
      "Les destinataires se tapent puis Entrée ou virgule ; une adresse invalide est dite en clair et le champ porte aria-invalid.",
      "Chaque pastille a son bouton « Retirer » ; Retour arrière dans le champ vide retire la dernière.",
      "L'envoi est un vrai formulaire ; la confirmation est un statut annoncé.",
    ],
    api: [
      { prop: "templates / values", type: "{ id, name, subject, body }[] / Record<string, string>", text: "Les modèles et les valeurs de leurs variables." },
      { prop: "defaultTo / attachments", type: "string[] / { name, size }[]", text: "Les destinataires et les pièces jointes de départ." },
      { prop: "onSend", type: "({ to, cc, subject, body, attachments, sendAt }) => void | Promise", text: "L'envoi ; sendAt vaut null pour un envoi immédiat." },
      { prop: "onAttach", type: "() => Attachment[] | Promise", text: "Le bouton « Joindre » : rends les fichiers choisis." },
      { prop: "EmailHistory.items", type: "{ id, to, subject, at, status }[]", text: "Les envois ; status vaut scheduled, sent, opened, clicked ou bounced." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "media-library",
    section: "ecrans",
    sub: "col-fichiers",
    title: "Médiathèque",
    lead: "Une médiathèque pour un éditeur ou un back-office : filtres par type, recherche, zone de dépôt, envois en cours, grille de vignettes à sélectionner, et un panneau de détails qui demande le texte alternatif des images. « Insérer » rend les fichiers choisis.",
    origin: "Refaite à partir du seul comportement de la médiathèque d'un outil de publication sous licence AGPL (aucune ligne lue ni reprise).",
    usage: `import { MediaLibrary } from "@/components/dahomey/refined/media-library"

<MediaLibrary
  items={files}
  uploads={uploads}
  onUpload={(files) => startUpload(files)}
  onAltChange={(id, alt) => saveAlt(id, alt)}
  onInsert={(ids) => insert(ids)}
/>`,
    a11y: [
      "La grille est une listbox à sélection multiple : flèches dans les deux sens, Début, Fin, Espace sélectionne, Entrée ouvre les détails.",
      "Le dépôt a toujours son bouton « parcours » ; chaque envoi est une progressbar nommée.",
      "Une image sans texte alternatif est marquée et le champ le demande en mots.",
    ],
    api: [
      { prop: "items", type: "{ id, name, kind, src?, alt?, size, width?, height?, added? }[]", text: "Les fichiers ; kind vaut image, video ou document." },
      {
        prop: "uploads / onUpload",
        type: "{ id, name, progress, error? }[] / (files: File[]) => void",
        text: "Les envois en cours (progress de 0 à 1) et la réception des fichiers.",
      },
      { prop: "onInsert / onAltChange", type: "(ids) => void / (id, alt) => void", text: "Le choix final et le texte alternatif." },
      { prop: "multiple", type: "boolean", default: "true", text: "Plusieurs fichiers à la fois." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "call-log",
    section: "ecrans",
    sub: "ia-voix",
    title: "Journal d'appels",
    lead: "Les appels d'un agent téléphonique ou d'une ligne d'assistance : la liste (sens, contact, heure, durée, issue ; tous ou manqués) et l'appel choisi avec son résumé et une transcription qui se lit : la réplique en cours est marquée, un clic y saute, une recherche surligne.",
    origin: "Pensé d'après le constat fait sur une ancienne app d'agent vocal, qui n'avait qu'une liste et un lecteur en dialogue : ici, la transcription est le lecteur.",
    usage: `import { CallLog } from "@/components/dahomey/refined/call-log"

<CallLog
  agentName="Assistante"
  calls={[{ id: "c1", contact: "Inès Dossou", direction: "in", when: "09:42", duration: 96, outcome: "RDV pris", transcript }]}
/>`,
    a11y: [
      "La position est un curseur natif qui dit le temps en mots ; chaque horodatage est un bouton qui y saute.",
      "La réplique en cours porte aria-current ; elle reste visible dans la transcription sans faire défiler la page.",
      "Un appel manqué le dit en mots, pas seulement en rouge.",
      "Sous prefers-reduced-motion, la transcription ne défile pas seule.",
    ],
    api: [
      {
        prop: "calls",
        type: "{ id, contact, number?, direction, when, duration, outcome?, summary?, transcript?, audioSrc? }[]",
        text: "Les appels ; direction vaut in, out ou missed, duration en secondes, transcript en répliques { at, speaker, text }.",
      },
      { prop: "agentName", type: "string", default: '"Agent"', text: "Le nom affiché pour l'agent." },
      { prop: "defaultSelected", type: "string", text: "L'appel ouvert au départ." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "workflow-builder",
    section: "ecrans",
    sub: "ia-agents",
    title: "Éditeur d'automatisation",
    lead: "Un éditeur d'automatisations sans bibliothèque de graphes : une colonne d'étapes reliées par un rail, le déclencheur en tête. Un « + » entre deux étapes ouvre le choix des modules sur place ; une étape ouvre ses réglages à côté ; chacune dit si elle est prête.",
    origin: "Refait d'après le canevas d'automatisations d'une ancienne app : modules par catégorie, panneau de réglages, et tout au clavier.",
    usage: `import { WorkflowBuilder } from "@/components/dahomey/refined/workflow-builder"

<WorkflowBuilder
  modules={[{ id: "email", category: "Messages", title: "Envoyer un e-mail", fields: [{ key: "template", label: "Modèle", type: "select", options: ["Bienvenue"] }] }]}
  nodes={nodes}
  onChange={setNodes}
/>`,
    a11y: [
      "Chaque étape est un bouton qui dit sa place, son module et son état (« 1 réglage à compléter »).",
      "Alt + flèches déplacent une étape, Suppr la retire ; le déclencheur reste en tête. Chaque changement est annoncé.",
      "Le choix des modules s'ouvre sur place, le focus dans sa recherche ; Échap le ferme et rend le focus au « + ».",
    ],
    api: [
      { prop: "modules", type: "{ id, category, title, description?, trigger?, fields? }[]", text: "Le catalogue ; fields décrit les réglages (text, number, select)." },
      { prop: "nodes / onChange", type: "{ id, module, config }[] / (nodes) => void", text: "Les étapes, contrôlées." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "contract-detail",
    section: "ecrans",
    sub: "co-abonnements",
    title: "Contrat d'entretien",
    lead: "La fiche d'un contrat d'entretien : ce qui est entretenu et pour qui, son statut, la durée en ligne avec aujourd'hui et la date de préavis, le prix, ce qui est couvert, et les visites en bande de mois (faites, prévues, en retard) avec la prochaine mise en avant.",
    origin: "Refait d'après la page de détail des contrats d'entretien d'une ancienne app d'artisans : une seule fiche lisible au lieu de 600 lignes.",
    usage: `import { ContractDetail } from "@/components/dahomey/refined/contract-detail"

<ContractDetail
  contract={{ number: "CT-2026-014", client: "Hôtel du Lac", subject: "Climatisation, 6 unités", start: "2026-02-01", end: "2027-01-31", price: 18000, period: "month", services, visits }}
  onRenew={renew}
  onSchedule={schedule}
/>`,
    a11y: [
      "Un article nommé par son objet ; la durée est une image nommée avec ses dates et sa part écoulée.",
      "La bande de mois est décorative ; la liste des visites dit tout en mots, la prochaine comprise.",
      "Ce qui n'est pas couvert est dit aux lecteurs d'écran, pas seulement grisé.",
    ],
    api: [
      {
        prop: "contract",
        type: "{ number, client, site?, subject, start, end, noticeDays?, autoRenew?, price, period, currency?, services, visits, terminated? }",
        text: "Le contrat ; price en unités mineures, visits { date, label, status, by? }.",
      },
      { prop: "now", type: "Date | string | number", text: "Le jour courant." },
      { prop: "onRenew / onTerminate / onSchedule", type: "() => void", text: "Les actions ; un bouton n'apparaît que si son rappel est donné." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "ai-document-builder",
    section: "ecrans",
    sub: "ia-artefacts",
    title: "Devis rédigé par l'assistant",
    lead: "Un document préparé par un assistant, montré pendant qu'il se construit : la demande dans la conversation, les étapes qui s'allument, et à côté le devis ou la facture qui se remplit ligne à ligne avec ses totaux. Prêt, il se crée d'un bouton ou se corrige d'une phrase.",
    origin: "Refait d'après la création de devis et factures par assistant d'une ancienne app d'artisans : le parcours devient un composant, sans dépendre d'un fournisseur.",
    usage: `import { AiDocumentBuilder } from "@/components/dahomey/refined/ai-document-builder"

<AiDocumentBuilder
  prompt="Un devis pour 40 chaises et 6 tables, livrées à Porto-Novo."
  steps={["Lire la demande", "Trouver les articles", "Calculer les totaux"]}
  document={{ kind: "Devis", number: "D-2026-118", client: "Lycée Béhanzin", taxRate: 0.18, lines }}
  tick={progress}
  onCreate={(doc) => save(doc)}
  onRefine={(text) => ask(text)}
/>`,
    a11y: [
      "Chaque étape dit son état aux lecteurs d'écran (en attente, en cours, fait).",
      "Le message « prêt » et ses actions arrivent dans une région annoncée poliment.",
      "Le document est un vrai tableau, ses totaux une liste de définitions.",
      `${PAUSE_NOTE} Sous prefers-reduced-motion, le brouillon fini s'affiche directement.`,
    ],
    api: [
      { prop: "prompt / steps", type: "string / string[]", text: "La demande et les étapes de l'assistant." },
      { prop: "document", type: "{ kind, number, client, lines, taxRate?, note? }", text: "Le document ; lines { label, quantity, unit } en unités mineures." },
      { prop: "tick", type: "number", text: "Ta propre progression (de 0 à étapes + lignes − 1) ; sans elle, il se joue seul." },
      { prop: "interval / currency", type: "number / string", default: '750 / "EUR"', text: "Le temps par pas et la devise." },
      { prop: "onCreate / onRefine", type: "(doc) => void / (text) => void", text: "La création et la demande de modification." },
      LOCALE,
      CLASS,
    ],
  },
];

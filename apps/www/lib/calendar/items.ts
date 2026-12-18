/*
 * The calendar family (« Agenda et réservation »): one entry per registry item of
 * registry-calendar.json, with its French copy, its API and its keyboard notes.
 * calendar-items.test.ts checks this list against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type CalSection = "application" | "vues" | "selecteurs" | "reservation";

export const CAL_SECTIONS: { id: CalSection; label: string }[] = [
  { id: "application", label: "Application" },
  { id: "vues", label: "Vues" },
  { id: "selecteurs", label: "Sélecteurs" },
  { id: "reservation", label: "Réservation" },
];

export type CalItem = {
  slug: string;
  section: CalSection;
  title: string;
  lead: string;
  /** Import line and a minimal use, as shown on the item page. */
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const LOCALE: ItemProp = { prop: "locale", type: '"fr" | "en"', default: '"fr"', text: "Langue et formats. En français la semaine commence le lundi et l'heure est sur 24 h." };
const ZONE: ItemProp = { prop: "timeZone", type: "string", default: "fuseau du navigateur", text: "Fuseau IANA d'affichage (« Africa/Porto-Novo »). Grilles, heures et libellés le suivent." };
const WEEK: ItemProp = { prop: "weekStartsOn", type: "0 – 6", default: "selon la langue", text: "Premier jour de la semaine (0 = dimanche)." };
const EVENTS: ItemProp[] = [
  { prop: "events", type: "CalendarEvent[]", text: "Événements contrôlés. Les répétitions (recurrence) sont développées pour la période affichée." },
  { prop: "defaultEvents", type: "CalendarEvent[]", text: "Événements de départ, en mode non contrôlé : le composant garde lui-même les modifications." },
  { prop: "onEventsChange", type: "(events) => void", text: "La liste complète après chaque création, déplacement, redimensionnement ou suppression." },
];
const DATE: ItemProp[] = [
  { prop: "date", type: "Date", text: "Date affichée, contrôlée." },
  { prop: "defaultDate", type: "Date", default: "aujourd'hui", text: "Date de départ, en mode non contrôlé." },
  { prop: "onDateChange", type: "(date) => void", text: "Appelé par Aujourd'hui, Précédent, Suivant et les raccourcis." },
];
const CALLBACKS: ItemProp[] = [
  { prop: "onEventCreate", type: "({ start, end, allDay }) => void", text: "Plage glissée ou choisie au clavier. Sans ce rappel, un événement « Nouvel événement » est ajouté." },
  { prop: "onEventChange", type: "(event) => void", text: "Après un déplacement ou un redimensionnement. Pour une répétition, toute la série est décalée." },
  { prop: "onEventClick", type: "(occurrence, element) => void", text: "Clic ou Entrée sur un événement." },
];

const TIME_A11Y = [
  "Les créneaux de 30 minutes forment une grille ARIA : flèches pour se déplacer, Page haut et Page bas par deux heures, Entrée pour créer un événement d'une heure.",
  "Un événement est un bouton : Entrée l'ouvre, les flèches haut et bas le déplacent par pas de 15 minutes, gauche et droite d'un jour, Maj + flèches changent sa durée.",
  "Chaque déplacement, redimensionnement ou création est annoncé dans une zone live polie.",
  "La ligne « Maintenant » porte l'heure en texte ; le fuseau est affiché en tête de la colonne des heures.",
];

export const CAL_ITEMS: CalItem[] = [
  {
    slug: "event-calendar",
    section: "application",
    title: "Agenda complet",
    lead: "L'application d'agenda entière : vues mois, semaine, jour et planning, mini-calendrier, agendas à masquer, fenêtre de création et d'édition, glisser-déposer et raccourcis clavier.",
    usage: `import { EventCalendar } from "@/components/dahomey/calendar/event-calendar"

export function Planning() {
  return <EventCalendar defaultEvents={[]} onEventsChange={(events) => save(events)} />
}`,
    a11y: [
      "Raccourcis comme Google Agenda, actifs hors des champs de saisie : T aujourd'hui, J ou N suivant, K ou P précédent, M W D A pour les vues, C pour créer.",
      "Le choix de la vue est un groupe de boutons radio : flèches pour passer d'une vue à l'autre.",
      "Le titre de la période est une zone live : changer de semaine ou de mois est annoncé.",
      ...TIME_A11Y.slice(0, 2),
    ],
    api: [
      { prop: "view", type: '"month" | "week" | "day" | "agenda"', text: "Vue contrôlée." },
      { prop: "defaultView", type: "CalendarView", default: '"week"', text: "Vue de départ." },
      { prop: "onViewChange", type: "(view) => void", text: "Changement de vue." },
      ...DATE,
      ...EVENTS,
      { prop: "calendars", type: "{ value: EventColor; label: string }[]", text: "Agendas nommés par couleur : listés dans le panneau, chacun peut être masqué, et proposés dans la fenêtre d'événement." },
      { prop: "sidebar", type: "boolean", default: "true", text: "Panneau latéral (bouton Créer, mini-calendrier, agendas) à partir de 900 px." },
      { prop: "readOnly", type: "boolean", default: "false", text: "Consultation seule : ni création, ni glisser, ni édition." },
      { prop: "shortcuts", type: "boolean", default: "true", text: "Raccourcis clavier." },
      LOCALE,
      ZONE,
      WEEK,
    ],
  },
  {
    slug: "calendar-month",
    section: "vues",
    title: "Mois",
    lead: "Le mois en grille : barres pour les événements de plusieurs jours, lignes horaires pour les autres, « n de plus » qui ouvre la journée. Glisser un événement le change de jour ; glisser sur des jours vides crée un événement sur toute la journée. Sur téléphone, des points et la liste du jour choisi.",
    usage: `import { CalendarMonth } from "@/components/dahomey/calendar/calendar-month"

<CalendarMonth defaultEvents={events} onDayClick={(day) => openDay(day)} />`,
    a11y: [
      "Grille ARIA avec en-têtes de colonnes : flèches d'un jour ou d'une semaine, Début et Fin de la semaine, Page haut et Page bas d'un mois (avec Maj, d'un an).",
      "Entrée sur un jour l'ouvre (onDayClick) ou crée un événement sur la journée.",
      "Chaque jour annonce sa date complète et son nombre d'événements ; aujourd'hui porte aria-current=\"date\".",
      "Un événement focalisé se déplace avec les flèches (un jour, une semaine).",
    ],
    api: [
      ...DATE,
      ...EVENTS,
      ...CALLBACKS,
      { prop: "onDayClick", type: "(day) => void", text: "Clic sur le numéro d'un jour, ou Entrée sur un jour." },
      { prop: "fixedWeeks", type: "boolean", default: "false", text: "Toujours six semaines, pour une hauteur constante." },
      { prop: "header", type: "boolean", default: "true", text: "En-tête avec le titre et la navigation." },
      { prop: "gridClassName", type: "string", default: '"h-[640px]"', text: "Classes du corps du mois (sa hauteur)." },
      LOCALE,
      ZONE,
      WEEK,
    ],
  },
  {
    slug: "calendar-week",
    section: "vues",
    title: "Semaine",
    lead: "Sept jours sur une grille horaire : glisser pour créer, déplacer d'un jour à l'autre, redimensionner par le bas. Les événements simultanés partagent la largeur, ceux de la journée occupent un bandeau, une ligne marque l'heure.",
    usage: `import { CalendarWeek } from "@/components/dahomey/calendar/calendar-week"

<CalendarWeek defaultEvents={events} timeZone="Africa/Porto-Novo" />`,
    a11y: TIME_A11Y,
    api: [
      ...DATE,
      ...EVENTS,
      ...CALLBACKS,
      { prop: "hourHeight", type: "number", default: "48", text: "Pixels par heure." },
      { prop: "step", type: "number", default: "15", text: "Pas d'aimantation des glisser et du clavier, en minutes." },
      { prop: "onDayClick", type: "(day) => void", text: "Clic sur l'en-tête d'un jour." },
      { prop: "gridClassName", type: "string", default: '"h-[640px]"', text: "Classes de la grille (sa hauteur)." },
      LOCALE,
      ZONE,
      WEEK,
    ],
  },
  {
    slug: "calendar-day",
    section: "vues",
    title: "Jour",
    lead: "Une journée sur la grille horaire, ou quelques jours côte à côte avec days={3}. Mêmes gestes que la semaine.",
    usage: `import { CalendarDay } from "@/components/dahomey/calendar/calendar-day"

<CalendarDay defaultEvents={events} days={3} />`,
    a11y: TIME_A11Y,
    api: [
      { prop: "days", type: "number", default: "1", text: "Nombre de jours consécutifs affichés." },
      ...DATE,
      ...EVENTS,
      ...CALLBACKS,
      { prop: "hourHeight", type: "number", default: "48", text: "Pixels par heure." },
      LOCALE,
      ZONE,
    ],
  },
  {
    slug: "time-grid",
    section: "vues",
    title: "Grille horaire",
    lead: "Le moteur des vues semaine et jour, sans en-tête : les colonnes de jours que tu choisis, le glisser-déposer, le redimensionnement, la disposition des chevauchements, le bandeau de la journée et la ligne de l'heure. Pour un planning de salles, de praticiens ou de machines.",
    usage: `import { TimeGrid } from "@/components/dahomey/calendar/time-grid"
import { weekDays } from "@/components/dahomey/calendar/calendar-core"

<TimeGrid days={weekDays(new Date(), 1)} events={events} onCreate={add} onEventChange={update} />`,
    a11y: TIME_A11Y,
    api: [
      { prop: "days", type: "Date[]", text: "Les jours en colonnes, dans l'ordre." },
      { prop: "events", type: "CalendarEvent[]", text: "Événements à placer." },
      { prop: "onCreate", type: "({ start, end, allDay }) => void", text: "Plage glissée, cliquée ou choisie au clavier." },
      { prop: "onEventChange", type: "(event, occurrence) => void", text: "Événement déplacé ou redimensionné (la série entière pour une répétition)." },
      { prop: "onEventClick", type: "(occurrence, element) => void", text: "Ouverture d'un événement." },
      { prop: "draft", type: "{ start, end } | null", text: "Emplacement réservé dessiné pendant qu'une fenêtre de création est ouverte." },
      { prop: "scrollTo", type: "number", default: "1 h avant maintenant, ou 8:00", text: "Défilement de départ, en minutes." },
      { prop: "hideAllDay", type: "boolean", default: "false", text: "Masque le bandeau de la journée." },
      { prop: "readOnly", type: "boolean", default: "false", text: "Sans création ni glisser." },
      LOCALE,
      ZONE,
    ],
  },
  {
    slug: "agenda",
    section: "vues",
    title: "Planning",
    lead: "Les événements d'une période en liste, groupés par jour : horaire, couleur, lieu, invités, répétition. Les jours vides sont sautés, aujourd'hui est marqué.",
    usage: `import { Agenda } from "@/components/dahomey/calendar/agenda"

<Agenda defaultEvents={events} days={14} onEventClick={(o) => open(o)} />`,
    a11y: [
      "Liste ordonnée de jours, chacun titré par sa date complète, puis la liste de ses événements en boutons.",
      "La période est un titre en zone live : la changer est annoncé.",
      "État vide explicite quand la période n'a rien.",
    ],
    api: [
      ...DATE,
      { prop: "days", type: "number", default: "30", text: "Nombre de jours couverts." },
      ...EVENTS.slice(0, 2),
      { prop: "onEventClick", type: "(occurrence, element) => void", text: "Ouverture d'un événement." },
      { prop: "empty", type: "ReactNode", text: "Remplace l'état vide." },
      LOCALE,
      ZONE,
    ],
  },
  {
    slug: "mini-calendar",
    section: "selecteurs",
    title: "Mini-calendrier",
    lead: "Un mois pour choisir un jour ou une période, sur un ou deux mois. Jours désactivés, bornes min et max, points sous les jours occupés.",
    usage: `import { MiniCalendar } from "@/components/dahomey/calendar/mini-calendar"

<MiniCalendar defaultValue={new Date()} onChange={setDay} />
<MiniCalendar mode="range" numberOfMonths={2} onChange={setRange} />`,
    a11y: [
      "Motif « date picker » du WAI : grille ARIA, flèches d'un jour ou d'une semaine, Début et Fin, Page haut et Page bas d'un mois, avec Maj d'un an.",
      "Entrée ou Espace choisit ; en mode période, Échap annule le premier jour choisi.",
      "Chaque jour annonce sa date complète, le début ou la fin de la période ; aujourd'hui porte aria-current=\"date\".",
    ],
    api: [
      { prop: "mode", type: '"single" | "range"', default: '"single"', text: "Un jour, ou une période." },
      { prop: "value / defaultValue", type: "Date | DateRange | null", text: "Valeur contrôlée, ou de départ." },
      { prop: "onChange", type: "(value) => void", text: "Jour choisi ; en période, quand les deux bouts sont choisis." },
      { prop: "month / defaultMonth", type: "Date", text: "Mois affiché." },
      { prop: "numberOfMonths", type: "1 | 2", default: "1", text: "Deux mois côte à côte (un seul sur téléphone)." },
      { prop: "isDisabled", type: "(day) => boolean", text: "Jours non choisissables." },
      { prop: "min / max", type: "Date", text: "Bornes." },
      { prop: "isMarked", type: "(day) => boolean", text: "Point sous le numéro du jour." },
      { prop: "size", type: '"sm" | "md"', default: '"md"', text: "Jours de 32 ou 36 px." },
      LOCALE,
      WEEK,
    ],
  },
  {
    slug: "date-picker",
    section: "selecteurs",
    title: "Sélecteur de date",
    lead: "Un champ qui ouvre un mois et des raccourcis (aujourd'hui, demain, lundi prochain, dans une semaine). Bouton pour vider, valeur envoyée au format yyyy-MM-dd dans un formulaire.",
    usage: `import { DatePicker } from "@/components/dahomey/calendar/date-picker"

<DatePicker name="echeance" aria-label="Échéance" clearable />`,
    a11y: [
      "Le champ est un bouton qui ouvre une fenêtre non modale ; le focus y entre et revient au champ à la fermeture, Échap ferme.",
      "Le nom accessible du champ porte la date choisie.",
      "Le mois suit le motif de grille ARIA du mini-calendrier.",
    ],
    api: [
      { prop: "value / defaultValue", type: "Date | null", text: "Date contrôlée, ou de départ." },
      { prop: "onChange", type: "(date) => void", text: "Date choisie ou vidée." },
      { prop: "presets", type: "boolean | { label, date }[]", default: "true", text: "Raccourcis intégrés, les tiens, ou aucun." },
      { prop: "name", type: "string", text: "Nom du champ de formulaire (yyyy-MM-dd)." },
      { prop: "clearable", type: "boolean", default: "false", text: "Bouton pour vider le champ." },
      { prop: "min / max / isDisabled", type: "Date / (day) => boolean", text: "Jours permis." },
      LOCALE,
      ZONE,
    ],
  },
  {
    slug: "date-range-picker",
    section: "selecteurs",
    title: "Sélecteur de période",
    lead: "Deux mois et une colonne de périodes : 7 ou 30 derniers jours, cette semaine, ce mois-ci, le mois dernier, ce trimestre, cette année. Un raccourci s'applique tout de suite ; un choix à la main se valide, avec le nombre de jours affiché.",
    usage: `import { DateRangePicker } from "@/components/dahomey/calendar/date-range-picker"

<DateRangePicker aria-label="Période" onChange={(range) => setFilter(range)} />`,
    a11y: [
      "Les raccourcis sont des boutons à état (aria-pressed) ; le choix courant est annoncé.",
      "Le résumé de la période et sa durée sont dans une zone live.",
      "Les deux mois suivent le motif de grille ARIA ; Échap annule un choix en cours puis ferme.",
    ],
    api: [
      { prop: "value / defaultValue", type: "{ from: Date; to: Date } | null", text: "Période contrôlée, ou de départ (jours inclus)." },
      { prop: "onChange", type: "(range) => void", text: "Période appliquée." },
      { prop: "presets", type: "boolean | RangePreset[]", default: "true", text: "Périodes intégrées, les tiennes, ou aucune." },
      { prop: "name", type: "string", text: "Envoie <name>-from et <name>-to dans un formulaire." },
      { prop: "min / max / isDisabled", type: "Date / (day) => boolean", text: "Jours permis." },
      LOCALE,
      ZONE,
    ],
  },
  {
    slug: "booking",
    section: "reservation",
    title: "Réservation",
    lead: "Une page de prise de rendez-vous : durée, jour aux créneaux ouverts, heure dans le fuseau du visiteur (qu'il peut changer), coordonnées, puis confirmation avec un fichier .ics. Les horaires d'ouverture se lisent dans le fuseau de l'hôte, les créneaux pris et le délai de prévenance sont retirés.",
    usage: `import { Booking } from "@/components/dahomey/calendar/booking"

<Booking
  host={{ name: "Afi Mensah", role: "Conseillère" }}
  title="Premier échange"
  durations={[15, 30, 60]}
  hostTimeZone="Africa/Porto-Novo"
  hours={{ 1: [[540, 720], [840, 1080]], 2: [[540, 1080]], 3: [[540, 1080]], 4: [[540, 1080]], 5: [[540, 960]] }}
  onBook={async (booking) => api.book(booking)}
/>`,
    a11y: [
      "Les jours sans créneau sont désactivés dans la grille ; les jours ouverts portent un point.",
      "Chaque créneau annonce son jour et son heure ; la durée est un groupe radio.",
      "Champs étiquetés, erreurs liées par aria-describedby ; le focus va au premier champ puis au titre de la confirmation.",
      "La confirmation utilise la rosette Dahomey, immobile si le mouvement est réduit.",
    ],
    api: [
      { prop: "host", type: "{ name; role?; image? }", text: "La personne rencontrée." },
      { prop: "title / description / location", type: "string", text: "Le rendez-vous." },
      { prop: "durations", type: "number[]", default: "[30]", text: "Durées proposées, en minutes." },
      { prop: "hours", type: "{ [weekday]: [start, end][] }", text: "Plages ouvertes par jour de semaine (0 = dimanche), en minutes, dans le fuseau de l'hôte." },
      { prop: "hostTimeZone", type: "string", text: "Fuseau de l'hôte." },
      { prop: "busy", type: "{ start; end }[]", text: "Créneaux déjà pris." },
      { prop: "closedDays", type: "string[]", text: "Jours fermés (yyyy-MM-dd)." },
      { prop: "minNoticeMinutes", type: "number", default: "120", text: "Délai minimum avant un rendez-vous." },
      { prop: "daysAhead", type: "number", default: "60", text: "Jusqu'où on peut réserver." },
      { prop: "timeZone / defaultTimeZone", type: "string", default: "fuseau du navigateur", text: "Fuseau du visiteur." },
      { prop: "onBook", type: "(details) => void | Promise", text: "Confirmation. Une erreur levée affiche un message et garde le formulaire." },
      LOCALE,
    ],
  },
  {
    slug: "event-dialog",
    section: "reservation",
    title: "Fenêtre d'événement",
    lead: "Créer ou modifier un événement : titre, jour, début et fin (ou toute la journée), répétition, couleur, invités, lieu et description. Supprimer une répétition demande : cette occurrence ou toute la série.",
    usage: `import { EventDialog } from "@/components/dahomey/calendar/event-dialog"

<EventDialog open={open} onOpenChange={setOpen} event={selected} onSave={save} onDelete={remove} />`,
    a11y: [
      "Fenêtre modale Base UI : le focus va au titre, reste piégé, Échap ferme et le focus revient au déclencheur.",
      "Heures en listes avec saisie rapide au clavier ; la fin affiche la durée de chaque choix.",
      "Les couleurs forment un groupe radio navigable aux flèches, chacune nommée.",
      "Invités : Entrée ou virgule ajoute une adresse, Retour arrière retire la dernière ; une adresse invalide est signalée.",
    ],
    api: [
      { prop: "open / defaultOpen / onOpenChange", type: "boolean", text: "Ouverture, contrôlée ou non." },
      { prop: "event", type: "CalendarEvent | null", text: "Événement à modifier ; sans lui, création." },
      { prop: "draft", type: "Partial<CalendarEvent>", text: "Préremplissage d'un nouvel événement (plage glissée)." },
      { prop: "occurrence", type: "Occurrence", text: "Occurrence cliquée, pour « supprimer cette occurrence »." },
      { prop: "onSave", type: "(event) => void", text: "Événement enregistré." },
      { prop: "onDelete", type: '(event, "occurrence" | "series", occurrence) => void', text: "Suppression." },
      { prop: "colors", type: "{ value; label }[]", text: "Couleurs proposées (par défaut les trois du thème et neutre)." },
      { prop: "trigger", type: "ReactElement", text: "Élément qui ouvre la fenêtre." },
      LOCALE,
      ZONE,
    ],
  },
];

export const CAL_COUNT = CAL_ITEMS.length;

export const calHref = (slug: string) => `/agenda/${slug}`;

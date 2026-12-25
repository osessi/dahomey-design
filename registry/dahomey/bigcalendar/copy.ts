/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { enUS, fr } from "date-fns/locale";

export type CalendarLocale = "fr" | "en";

const COPY = {
  fr: {
    dfns: fr,
    week: { weekStartsOn: 1 },
    hourCycle: 24,
    time: "HH:mm",
    hour: "HH:mm",
    date: "d MMM yyyy",
    dateTime: "d MMM yyyy, HH:mm",
    today: "Aujourd'hui",
    previous: "Période précédente",
    next: "Période suivante",
    view: "Vue",
    day: "Jour",
    weekView: "Semaine",
    count: (n: number) => (n > 1 ? `${n} évènements` : `${n} évènement`),
    person: "Personne",
    everyone: "Tout le monde",
    grid: "Grille horaire",
    now: "En ce moment",
    nothing: "Rien en ce moment",
    dayOf: (n: number, total: number) => `Jour ${n} sur ${total} · `,
    responsible: "Responsable",
    start: "Début",
    end: "Fin",
    description: "Description",
    close: "Fermer",
    settings: "Réglages de l'agenda",
    badge: "Style des évènements",
    badges: { dot: "Pastille", colored: "Couleur", mixed: "Couleur et pastille" },
    visible: "Heures affichées",
    visibleHint: "Un évènement en dehors de ces heures agrandit la grille : il n'est jamais caché.",
    working: "Heures d'ouverture",
    workingHint: "Les heures fermées sont hachurées dans les vues jour et semaine.",
    from: "De",
    to: "À",
    closed: "Fermé",
    apply: "Appliquer",
    order: "L'heure de fin doit venir après l'heure de début.",
  },
  en: {
    dfns: enUS,
    week: { weekStartsOn: 0 },
    hourCycle: 12,
    time: "h:mm a",
    hour: "hh a",
    date: "MMM d, yyyy",
    dateTime: "MMM d, yyyy h:mm a",
    today: "Today",
    previous: "Previous period",
    next: "Next period",
    view: "View",
    day: "Day",
    weekView: "Week",
    count: (n: number) => (n === 1 ? "1 event" : `${n} events`),
    person: "Person",
    everyone: "Everyone",
    grid: "Hour grid",
    now: "Happening now",
    nothing: "Nothing at the moment",
    dayOf: (n: number, total: number) => `Day ${n} of ${total} • `,
    responsible: "Responsible",
    start: "Start date",
    end: "End date",
    description: "Description",
    close: "Close",
    settings: "Calendar settings",
    badge: "Event style",
    badges: { dot: "Dot", colored: "Colored", mixed: "Mixed" },
    visible: "Visible hours",
    visibleHint: "An event outside these hours stretches the grid: it is never hidden.",
    working: "Working hours",
    workingHint: "Hours outside the working hours are hatched in the week and day views.",
    from: "From",
    to: "To",
    closed: "Closed",
    apply: "Apply",
    order: "The end must come after the start.",
  },
} as const;

export type CalendarCopy = (typeof COPY)[CalendarLocale];

export const calendarCopy = (locale: CalendarLocale): CalendarCopy => COPY[locale];

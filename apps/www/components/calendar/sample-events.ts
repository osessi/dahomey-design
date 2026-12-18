import { type CalendarEvent, atMinutes, dayStart, shiftDays, weekDays } from "@/registry/dahomey/ui/calendar/calendar-core";

/** Sample events around the current week, so every demo shows a living calendar. */
export function sampleEvents(now: Date, zone?: string): CalendarEvent[] {
  const week = weekDays(now, 1, zone);
  const [mon, tue, wed, thu, fri] = week;
  const at = (day: Date, h: number, m = 0) => atMinutes(day, h * 60 + m, zone);
  const span = (day: Date, h: number, m: number, minutes: number) => ({ start: at(day, h, m), end: new Date(at(day, h, m).getTime() + minutes * 60_000) });
  return [
    {
      id: "standup",
      title: "Point d'équipe",
      ...span(mon, 9, 30, 15),
      color: "brand-2",
      location: "Visio",
      recurrence: { freq: "weekly", byWeekday: [1, 2, 3, 4, 5] },
    },
    { id: "review", title: "Revue produit", ...span(tue, 10, 0, 90), color: "primary", location: "Salle Ganvié", guests: ["afi@exemple.bj", "kossi@exemple.bj", "nadia@exemple.fr"] },
    { id: "design", title: "Atelier design", ...span(tue, 10, 30, 60), color: "brand-3" },
    { id: "client", title: "Appel client", ...span(tue, 11, 0, 30), color: "neutral" },
    { id: "lunch", title: "Déjeuner avec Afi", ...span(wed, 12, 30, 75), color: "brand-3", location: "Cotonou" },
    { id: "focus", title: "Temps de concentration", ...span(wed, 14, 0, 120), color: "neutral" },
    { id: "demo", title: "Démo aux partenaires", ...span(thu, 15, 0, 60), color: "primary", guests: ["equipe@exemple.bj"] },
    { id: "sport", title: "Sport", ...span(mon, 18, 0, 60), color: "brand-3", recurrence: { freq: "weekly", byWeekday: [1, 4] } },
    { id: "ship", title: "Mise en ligne v1.2", ...span(fri, 16, 0, 45), color: "primary" },
    {
      id: "seminar",
      title: "Séminaire à Ouidah",
      start: dayStart(wed, zone),
      end: dayStart(shiftDays(fri, 1, zone), zone),
      allDay: true,
      color: "brand-2",
    },
    { id: "night", title: "Mise à jour serveurs", start: at(thu, 22, 0), end: at(fri, 1, 0), color: "neutral" },
    { id: "monthly", title: "Bilan du mois", ...span(shiftDays(mon, 14, zone), 16, 0, 60), color: "primary", recurrence: { freq: "monthly" } },
    { id: "holiday", title: "Congés", start: dayStart(shiftDays(mon, 17, zone), zone), end: dayStart(shiftDays(mon, 22, zone), zone), allDay: true, color: "brand-3" },
  ];
}

export const SAMPLE_CALENDARS = [
  { value: "primary", label: "Travail" },
  { value: "brand-2", label: "Équipe" },
  { value: "brand-3", label: "Personnel" },
  { value: "neutral", label: "Autre" },
];

export const SAMPLE_HOURS = {
  1: [[9 * 60, 12 * 60], [14 * 60, 18 * 60]],
  2: [[9 * 60, 18 * 60]],
  3: [[9 * 60, 12 * 60]],
  4: [[9 * 60, 18 * 60]],
  5: [[9 * 60, 16 * 60]],
} as Record<number, [number, number][]>;

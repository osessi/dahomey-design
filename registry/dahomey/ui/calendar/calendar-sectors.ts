/*
 * Sector packs for the Dahomey calendar: the words, the event categories and the isometric
 * figures that dress a calendar for a trade (a hospital, a salon, a garage…). Plain data and
 * small helpers, no React. Figures are named by their isometric slug
 * (components/dahomey/isometric/figures/<slug>.ts).
 */
import type { CalendarEvent, CalendarLocale } from "./calendar-core";

export type SectorId =
  | "hospital"
  | "clinic"
  | "dental"
  | "pharmacy"
  | "salon"
  | "restaurant"
  | "school"
  | "gym"
  | "garage"
  | "law"
  | "hotel"
  | "coworking";

/** A theme chart colour (shadcn `--chart-1` … `--chart-5`), with a Dahomey fallback. */
export type SectorColor = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5";

export type Localized = Record<CalendarLocale, string>;

/** A noun in both languages, singular and plural. `gender` is the French grammatical gender. */
export type SectorWord = {
  fr: { one: string; many: string; gender: "m" | "f" };
  en: { one: string; many: string };
};

export type SectorCategory = {
  /** Stable id, stored on events as `category`. */
  id: string;
  label: Localized;
  color: SectorColor;
  /** Isometric figure slug shown next to the category. */
  figure: string;
  /** Usual length in minutes, used for new bookings. */
  duration: number;
};

export type CalendarSector = {
  id: SectorId | (string & {});
  name: Localized;
  vocabulary: {
    /** Who comes: patient, client, élève, convive… */
    client: SectorWord;
    /** What is booked: consultation, rendez-vous, réservation, cours… */
    booking: SectorWord;
    /** Who serves: médecin, coiffeur, enseignant… */
    staff: SectorWord;
  };
  categories: SectorCategory[];
  /** The sector's main figure (headers, empty states). */
  figure: string;
  /** Usual opening hours, in minutes from midnight: where the day grid scrolls to. */
  hours: [number, number];
  empty: { title: Localized; hint: Localized };
};

/** An event of a sector calendar: a CalendarEvent with its category and who it is for. */
export type SectorEvent = CalendarEvent & {
  /** A category id of the sector. Unknown or missing ids fall back to the first category. */
  category?: string;
  /** The client, patient, guest… */
  client?: string;
  /** Who handles it (a doctor, a stylist, a room). */
  staff?: string;
  status?: "confirmed" | "pending" | "cancelled";
};

const w = (frOne: string, frMany: string, gender: "m" | "f", enOne: string, enMany: string): SectorWord => ({
  fr: { one: frOne, many: frMany, gender },
  en: { one: enOne, many: enMany },
});
const l = (fr: string, en: string): Localized => ({ fr, en });
const cat = (id: string, fr: string, en: string, color: SectorColor, figure: string, duration: number): SectorCategory => ({
  id,
  label: { fr, en },
  color,
  figure,
  duration,
});
const H = (from: number, to: number): [number, number] => [from * 60, to * 60];

const PATIENT = w("patient", "patients", "m", "patient", "patients");
const CLIENT = w("client", "clients", "m", "client", "clients");
const RDV = w("rendez-vous", "rendez-vous", "m", "appointment", "appointments");

export const SECTORS: Record<SectorId, CalendarSector> = {
  hospital: {
    id: "hospital",
    name: l("Hôpital", "Hospital"),
    vocabulary: { client: PATIENT, booking: w("consultation", "consultations", "f", "appointment", "appointments"), staff: w("médecin", "médecins", "m", "doctor", "doctors") },
    categories: [
      cat("consultation", "Consultation", "Consultation", "chart-1", "sante-blood-pressure", 30),
      cat("surgery", "Bloc opératoire", "Surgery", "chart-2", "sante-heart-monitor", 120),
      cat("lab", "Analyses", "Lab tests", "chart-3", "sante-test-tubes", 15),
      cat("emergency", "Urgences", "Emergency", "chart-4", "sante-ambulance", 60),
    ],
    figure: "sante-hospital",
    hours: H(7, 20),
    empty: {
      title: l("Aucune consultation ce jour", "No appointments this day"),
      hint: l("Les consultations, passages au bloc et analyses s'afficheront ici.", "Consultations, surgery slots and lab tests will show up here."),
    },
  },
  clinic: {
    id: "clinic",
    name: l("Cabinet médical", "General practice"),
    vocabulary: { client: PATIENT, booking: RDV, staff: w("médecin", "médecins", "m", "doctor", "doctors") },
    categories: [
      cat("consultation", "Consultation", "Consultation", "chart-1", "sante-blood-pressure", 20),
      cat("vaccination", "Vaccination", "Vaccination", "chart-2", "sante-syringe", 15),
      cat("child", "Suivi de l'enfant", "Child check-up", "chart-3", "sante-medical-scale", 30),
      cat("remote", "Téléconsultation", "Video consultation", "chart-4", "video-conference", 20),
    ],
    figure: "sante-health-post",
    hours: H(8, 18),
    empty: {
      title: l("Aucun rendez-vous ce jour", "No appointments this day"),
      hint: l("Ajoutez un rendez-vous en glissant sur la grille.", "Add an appointment by dragging on the grid."),
    },
  },
  dental: {
    id: "dental",
    name: l("Cabinet dentaire", "Dental practice"),
    vocabulary: { client: PATIENT, booking: RDV, staff: w("dentiste", "dentistes", "m", "dentist", "dentists") },
    categories: [
      cat("checkup", "Contrôle", "Check-up", "chart-1", "sante-dental-chair", 30),
      cat("care", "Soins", "Treatment", "chart-2", "sante-syringe", 45),
      cat("urgent", "Urgence dentaire", "Dental emergency", "chart-4", "sante-first-aid-kit", 30),
    ],
    figure: "sante-dental-chair",
    hours: H(8, 18),
    empty: {
      title: l("Aucun rendez-vous ce jour", "No appointments this day"),
      hint: l("Le fauteuil est libre. Glissez sur la grille pour réserver un créneau.", "The chair is free. Drag on the grid to book a slot."),
    },
  },
  pharmacy: {
    id: "pharmacy",
    name: l("Pharmacie", "Pharmacy"),
    vocabulary: { client: CLIENT, booking: RDV, staff: w("pharmacien", "pharmaciens", "m", "pharmacist", "pharmacists") },
    categories: [
      cat("vaccination", "Vaccination", "Vaccination", "chart-1", "sante-syringe", 15),
      cat("prescription", "Ordonnance à préparer", "Prescription pick-up", "chart-2", "sante-pill-bottle", 15),
      cat("blood-pressure", "Prise de tension", "Blood pressure check", "chart-3", "sante-blood-pressure", 10),
      cat("delivery", "Livraison", "Delivery", "chart-4", "afrique-zemidjan", 30),
    ],
    figure: "sante-pharmacy",
    hours: H(8, 21),
    empty: {
      title: l("Aucun rendez-vous ce jour", "No appointments this day"),
      hint: l("Vaccinations, ordonnances et livraisons prévues s'afficheront ici.", "Planned vaccinations, prescriptions and deliveries will show up here."),
    },
  },
  salon: {
    id: "salon",
    name: l("Salon de coiffure", "Hair salon"),
    vocabulary: { client: CLIENT, booking: RDV, staff: w("coiffeur", "coiffeurs", "m", "stylist", "stylists") },
    categories: [
      cat("cut", "Coupe", "Haircut", "chart-1", "barber-chair", 30),
      cat("braids", "Tresses", "Braids", "chart-2", "armchair", 180),
      cat("colour", "Coloration", "Colour", "chart-3", "interface-color-palette", 90),
    ],
    figure: "barber-chair",
    hours: H(9, 20),
    empty: {
      title: l("Aucun rendez-vous ce jour", "No appointments this day"),
      hint: l("Les coupes, tresses et colorations réservées s'afficheront ici.", "Booked cuts, braids and colours will show up here."),
    },
  },
  restaurant: {
    id: "restaurant",
    name: l("Restaurant", "Restaurant"),
    vocabulary: {
      client: w("convive", "convives", "m", "guest", "guests"),
      booking: w("réservation", "réservations", "f", "booking", "bookings"),
      staff: w("serveur", "serveurs", "m", "server", "servers"),
    },
    categories: [
      cat("lunch", "Déjeuner", "Lunch", "chart-1", "maison-dining-table", 90),
      cat("dinner", "Dîner", "Dinner", "chart-2", "serving-cloche", 120),
      cat("event", "Privatisation", "Private event", "chart-3", "gift-box", 180),
    ],
    figure: "serving-cloche",
    hours: H(11, 23),
    empty: {
      title: l("Aucune réservation ce jour", "No bookings this day"),
      hint: l("Les tables réservées pour le déjeuner et le dîner s'afficheront ici.", "Tables booked for lunch and dinner will show up here."),
    },
  },
  school: {
    id: "school",
    name: l("École", "School"),
    vocabulary: {
      client: w("élève", "élèves", "m", "student", "students"),
      booking: w("cours", "cours", "m", "class", "classes"),
      staff: w("enseignant", "enseignants", "m", "teacher", "teachers"),
    },
    categories: [
      cat("class", "Cours", "Class", "chart-1", "education-blackboard", 60),
      cat("exam", "Devoir surveillé", "Exam", "chart-2", "education-school-desk", 120),
      cat("parents", "Réunion de parents", "Parent meeting", "chart-3", "attendance-sheet", 60),
      cat("trip", "Sortie scolaire", "School trip", "chart-4", "education-school-bus", 240),
    ],
    figure: "education-school-building",
    hours: H(7, 18),
    empty: {
      title: l("Aucun cours ce jour", "No classes this day"),
      hint: l("Les cours, devoirs et sorties de la classe s'afficheront ici.", "Classes, exams and trips will show up here."),
    },
  },
  gym: {
    id: "gym",
    name: l("Salle de sport", "Gym"),
    vocabulary: {
      client: w("adhérent", "adhérents", "m", "member", "members"),
      booking: w("séance", "séances", "f", "session", "sessions"),
      staff: w("coach", "coachs", "m", "coach", "coaches"),
    },
    categories: [
      cat("strength", "Musculation", "Strength", "chart-1", "sante-dumbbell-rack", 60),
      cat("dance", "Cours de danse", "Dance class", "chart-2", "djembe", 60),
      cat("assessment", "Bilan forme", "Fitness assessment", "chart-3", "sante-medical-scale", 45),
    ],
    figure: "sante-dumbbell-rack",
    hours: H(6, 22),
    empty: {
      title: l("Aucune séance ce jour", "No sessions this day"),
      hint: l("Les cours collectifs et séances de coaching s'afficheront ici.", "Group classes and coaching sessions will show up here."),
    },
  },
  garage: {
    id: "garage",
    name: l("Garage", "Garage"),
    vocabulary: {
      client: CLIENT,
      booking: w("intervention", "interventions", "f", "job", "jobs"),
      staff: w("mécanicien", "mécaniciens", "m", "mechanic", "mechanics"),
    },
    categories: [
      cat("service", "Révision", "Service", "chart-1", "transport-car-lift", 90),
      cat("repair", "Réparation", "Repair", "chart-2", "industrie-toolbox", 180),
      cat("diagnostic", "Diagnostic", "Diagnostics", "chart-3", "industrie-control-panel", 45),
      cat("tyres", "Pneus", "Tyres", "chart-4", "transport-car", 30),
    ],
    figure: "transport-car-lift",
    hours: H(8, 18),
    empty: {
      title: l("Aucune intervention ce jour", "No jobs this day"),
      hint: l("Le pont est libre. Les révisions et réparations prévues s'afficheront ici.", "The lift is free. Planned services and repairs will show up here."),
    },
  },
  law: {
    id: "law",
    name: l("Cabinet d'avocats", "Law office"),
    vocabulary: { client: CLIENT, booking: RDV, staff: w("avocat", "avocats", "m", "lawyer", "lawyers") },
    categories: [
      cat("consultation", "Consultation", "Consultation", "chart-1", "fichiers-binders", 60),
      cat("hearing", "Audience", "Court hearing", "chart-2", "gavel", 120),
      cat("signing", "Signature d'acte", "Deed signing", "chart-3", "signature", 45),
      cat("deadline", "Échéance", "Deadline", "chart-4", "planner", 30),
    ],
    figure: "gavel",
    hours: H(8, 19),
    empty: {
      title: l("Aucun rendez-vous ce jour", "No meetings this day"),
      hint: l("Consultations, audiences et échéances s'afficheront ici.", "Consultations, hearings and deadlines will show up here."),
    },
  },
  hotel: {
    id: "hotel",
    name: l("Hôtel", "Hotel"),
    vocabulary: {
      client: CLIENT,
      booking: w("réservation", "réservations", "f", "booking", "bookings"),
      staff: w("réceptionniste", "réceptionnistes", "m", "receptionist", "receptionists"),
    },
    categories: [
      cat("check-in", "Arrivée", "Check-in", "chart-1", "reception-bell", 30),
      cat("stay", "Séjour", "Stay", "chart-2", "maison-bed", 60),
      cat("meeting", "Salle de séminaire", "Conference room", "chart-3", "video-conference", 240),
      cat("dining", "Restaurant", "Restaurant", "chart-4", "serving-cloche", 90),
    ],
    figure: "reception-bell",
    hours: H(6, 23),
    empty: {
      title: l("Aucune réservation ce jour", "No bookings this day"),
      hint: l("Arrivées, salles et tables réservées s'afficheront ici.", "Check-ins, rooms and tables booked will show up here."),
    },
  },
  coworking: {
    id: "coworking",
    name: l("Espace de coworking", "Coworking space"),
    vocabulary: {
      client: w("membre", "membres", "m", "member", "members"),
      booking: w("réservation", "réservations", "f", "booking", "bookings"),
      staff: w("hôte", "hôtes", "m", "host", "hosts"),
    },
    categories: [
      cat("meeting-room", "Salle de réunion", "Meeting room", "chart-1", "video-conference", 60),
      cat("desk", "Poste nomade", "Hot desk", "chart-2", "laptop", 240),
      cat("booth", "Cabine d'appel", "Phone booth", "chart-3", "communication-headset", 30),
      cat("event", "Événement", "Event", "chart-4", "communication-megaphone", 120),
    ],
    figure: "laptop",
    hours: H(8, 20),
    empty: {
      title: l("Aucune réservation ce jour", "No bookings this day"),
      hint: l("Salles, postes et cabines réservés s'afficheront ici.", "Rooms, desks and booths booked will show up here."),
    },
  },
};

export const SECTOR_IDS = Object.keys(SECTORS) as SectorId[];

/** Every figure slug the packs use (heroes and categories), without duplicates. */
export const SECTOR_FIGURE_SLUGS: string[] = [
  ...new Set(Object.values(SECTORS).flatMap((s) => [s.figure, ...s.categories.map((c) => c.figure)])),
];

/** A pack from its id, or the pack itself. */
export function resolveSector(sector: CalendarSector | SectorId): CalendarSector {
  return typeof sector === "string" ? SECTORS[sector] : sector;
}

const FALLBACK: Record<SectorColor, string> = {
  "chart-1": "var(--primary)",
  "chart-2": "var(--brand-2, var(--primary))",
  "chart-3": "var(--brand-3, var(--primary))",
  "chart-4": "color-mix(in oklab, var(--brand-2, var(--primary)) 50%, var(--foreground))",
  "chart-5": "var(--muted-foreground)",
};

/** The CSS colour of a chart token: the theme's `--chart-n`, else a Dahomey brand colour. */
export function sectorColorValue(color: SectorColor): string {
  return `var(--${color}, ${FALLBACK[color]})`;
}

/** The category of an event: its own, else the sector's first. */
export function categoryOf(sector: CalendarSector, event: Pick<SectorEvent, "category">): SectorCategory {
  return sector.categories.find((c) => c.id === event.category) ?? sector.categories[0];
}

/** A sector noun for a count: `1 patient`, `3 consultations`, `2 cours`. Without `count`, the singular. */
export function sectorWord(word: SectorWord, locale: CalendarLocale, count?: number): string {
  const forms = word[locale];
  const plural = count !== undefined && (locale === "fr" ? Math.abs(count) >= 2 : count !== 1);
  return plural ? forms.many : forms.one;
}

/** `3 consultations`, `1 rendez-vous`, `0 bookings`. */
export function countWith(word: SectorWord, locale: CalendarLocale, count: number): string {
  return `${count} ${sectorWord(word, locale, count)}`;
}

/** French agreement helper: picks the masculine or feminine form for a sector word. */
export function agree(word: SectorWord, masculine: string, feminine: string): string {
  return word.fr.gender === "f" ? feminine : masculine;
}

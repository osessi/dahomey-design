/**
 * Programme d'évènement, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export interface Session {
  description?: string;
  endTime?: string;
  isBreak?: boolean;
  room?: string;
  speaker?: string;
  time: string;
  title: string;
  track?: string;
}

export interface DaySchedule {
  date: string;
  label: string;
  sessions: Session[];
}

export interface Track {
  color: string;
  name: string;
}

export interface EventAgendaProps {
  accentColor?: string;
  date: string;
  days: DaySchedule[];
  emergencyContact?: string;
  endDate?: string;
  eventName: string;
  renderingBase?: "takumi" | "forme";
  tracks?: Track[];
  venue: string;
  wifiInfo?: string;
}

export const sampleEventAgendaData: EventAgendaProps = {
  accentColor: "#dc2626",
  date: "20 octobre 2026",
  days: [
    {
      date: "20 octobre 2026",
      label: "Jour 1",
      sessions: [
        {
          description:
            "Accueil, retrait des badges et petit-déjeuner.",
          endTime: "09:00",
          isBreak: true,
          time: "08:00",
          title: "Accueil et petit-déjeuner",
        },
        {
          description:
            "Les évolutions récentes des interfaces et la route à venir.",
          endTime: "09:45",
          room: "Grande salle",
          speaker: "Aïcha Bello",
          time: "09:00",
          title: "Ouverture : dix ans d'interfaces à venir",
          track: "Interfaces",
        },
        {
          description:
            "Architectures éprouvées, rendu progressif et cas limites.",
          endTime: "10:45",
          room: "Salle A",
          speaker: "Koffi Mensah",
          time: "10:00",
          title: "Composants serveur en production",
          track: "Interfaces",
        },
        {
          description:
            "Signaux, état atomique et synchronisation avec le serveur.",
          endTime: "10:45",
          room: "Salle B",
          speaker: "Nadia Houngbo",
          time: "10:00",
          title: "Gérer l'état en 2026",
          track: "Ecosystem",
        },
        {
          description: "Café servi dans le hall d'exposition.",
          endTime: "11:30",
          isBreak: true,
          time: "11:00",
          title: "Pause café et rencontres",
        },
        {
          description:
            "Atteindre le niveau AAA avec des composants sans style.",
          endTime: "12:15",
          room: "Salle A",
          speaker: "Fifamè Adjovi",
          time: "11:30",
          title: "Des systèmes de design accessibles",
          track: "Interfaces",
        },
        {
          description:
            "Ce que la mémoïsation automatique change au rendu.",
          endTime: "12:15",
          room: "Salle B",
          speaker: "Romaric Dossou",
          time: "11:30",
          title: "Le compilateur, vu de l'intérieur",
          track: "Ecosystem",
        },
        {
          description: "Déjeuner servi dans la grande salle.",
          endTime: "13:45",
          isBreak: true,
          time: "12:30",
          title: "Déjeuner et stands partenaires",
        },
        {
          description:
            "Exercices pratiques : actions, mises à jour optimistes, nouveaux hooks.",
          endTime: "15:30",
          room: "Salle d'atelier",
          speaker: "Sèna Agossou",
          time: "14:00",
          title: "Atelier pratique : construire une interface moderne",
          track: "Workshop",
        },
        {
          description:
            "Découper une application entre plusieurs équipes produit.",
          endTime: "15:00",
          room: "Salle A",
          speaker: "Ibrahim Soulé",
          time: "14:00",
          title: "Micro-interfaces à grande échelle",
          track: "Ecosystem",
        },
        {
          endTime: "16:00",
          isBreak: true,
          time: "15:30",
          title: "Rafraîchissements",
        },
        {
          description:
            "Retour sur la journée, micro ouvert et programme de la soirée.",
          endTime: "17:00",
          room: "Grande salle",
          speaker: "Mariam Traoré",
          time: "16:00",
          title: "Clôture et questions du public",
          track: "Interfaces",
        },
      ],
    },
    {
      date: "21 octobre 2026",
      label: "Jour 2",
      sessions: [
        {
          description: "Collation dans l'espace de rencontres.",
          endTime: "09:30",
          isBreak: true,
          time: "08:30",
          title: "Café d'accueil",
        },
        {
          description:
            "Comment les agents et les interfaces génératives changent les applications.",
          endTime: "10:30",
          room: "Grande salle",
          speaker: "Yao Kouassi",
          time: "09:30",
          title: "Interfaces et agents : ce qui vient",
          track: "Interfaces",
        },
        {
          description:
            "Mesures utiles, signaux web essentiels et fil principal dégagé.",
          endTime: "11:45",
          room: "Salle A",
          speaker: "Afi Mensah",
          time: "10:45",
          title: "Mesurer la performance d'une application web",
          track: "Interfaces",
        },
        {
          description:
            "Moteurs de synchronisation, conflits et requêtes locales rapides.",
          endTime: "11:45",
          room: "Salle B",
          speaker: "Gildas Ahouansou",
          time: "10:45",
          title: "Applications hors ligne et bases locales",
          track: "Ecosystem",
        },
        {
          description:
            "Présentations éclair de 5 minutes, proposées par le public.",
          endTime: "13:15",
          isBreak: true,
          time: "12:00",
          title: "Déjeuner et présentations éclair",
        },
        {
          description:
            "Analyser un vrai code, traquer les fuites mémoire, alléger le paquet.",
          endTime: "15:00",
          room: "Salle d'atelier",
          speaker: "Chantal Zinsou",
          time: "13:30",
          title: "Atelier pratique d'optimisation",
          track: "Workshop",
        },
        {
          description:
            "Outils de compilation, formatage et vitesse de développement.",
          endTime: "16:15",
          room: "Grande salle",
          speaker: "Intervenants invités",
          time: "15:15",
          title: "Table ronde : l'avenir des outils de développement",
          track: "Ecosystem",
        },
        {
          description: "Cocktail sur la terrasse du centre.",
          endTime: "18:00",
          isBreak: true,
          time: "16:30",
          title: "Cocktail de clôture",
        },
      ],
    },
  ],
  emergencyContact:
    "Accueil organisateurs : +229 01 00 00 00 00 · urgence@rencontres-design.example",
  endDate: "21 octobre 2026",
  eventName: "Rencontres Design 2026",
  tracks: [
    { color: "#3b82f6", name: "Interfaces" },
    { color: "#10b981", name: "Ecosystem" },
    { color: "#f59e0b", name: "Workshop" },
  ],
  venue: "Palais des congrès de Cotonou",
  wifiInfo: "Wi-Fi : Rencontres / mot de passe : design2026",
};

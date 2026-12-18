"use client";

/**
 * Day agenda demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DayAgenda } from "@/registry/dahomey/knowns/blocks/schedule/day-agenda";

const d = (h: number, m = 0) => new Date(2026, 11, 4, h, m);

export default function Demo() {
  return (
    <div className="w-[780px]">
      <DayAgenda
        defaultValue={new Date(2026, 11, 4)}
        events={[
          { id: "1", title: "Point d'équipe", start: d(9), end: d(9, 30), people: [{ name: "Koffi Mensah" }, { name: "Aïcha Bello" }, { name: "Nadia Houngbo" }], mine: true },
          { id: "2", title: "Revue produit avec Aïcha", start: d(10, 30), end: d(11, 15), link: { label: "appel.exemple.com/aicha", href: "#" }, people: [{ name: "Aïcha Bello" }] },
          { id: "3", title: "Entretien de recrutement", start: d(14), end: d(15), status: "tentative", place: "Salle 2A" },
          { id: "4", title: "Démo client Atlantique Fret", start: d(16), end: d(16, 45), note: "Préparer le tableau par entrepôt." },
        ]}
        onAdd={() => {}}
        onEventClick={() => {}}
      />
    </div>
  );
}

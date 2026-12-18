"use client";

/**
 * Booking card demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BookingCard } from "@/registry/dahomey/knowns/blocks/schedule/booking-card";
import { buildSlots } from "@/registry/dahomey/knowns/time-slots/time-slots";

export default function Demo() {
  return (
    <div className="w-[760px]">
      <BookingCard
        title="Réserver un appel"
        description="Revue produit avec Aïcha Bello, Atlantique Fret"
        getSlots={(day, duration) => buildSlots({ day, timeZone: "Africa/Porto-Novo", from: "09:00", to: "16:00", step: 30, duration })}
        defaultDuration={45}
        isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
        timeZone="Africa/Porto-Novo"
        host={{ name: "Aïcha Bello", timeZone: "Africa/Porto-Novo" }}
        where={{ label: "Appel vidéo", detail: "Le lien est dans l'invitation" }}
        onConfirm={() => {}}
      />
    </div>
  );
}

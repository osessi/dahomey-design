"use client";

/**
 * Testimonials demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Testimonials } from "@/registry/dahomey/knowns/blocks/marketing/testimonials";
import { face } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <Testimonials
        eyebrow="Clients"
        title="Des équipes qui s'appuient sur nos agents"
        columns={3}
        items={[
          { quote: "Nous avons remplacé trois tableaux de bord internes par un seul tableau d'agents.", name: "Aïcha Bello", role: "Responsable plateforme", company: "Atlantique Fret", avatar: face("Aicha"), rating: 5, highlight: true },
          { quote: "Les demandes d'accord arrivent dans la discussion ; plus personne ne cherche le bon onglet.", name: "Koffi Mensah", role: "Directeur financier", company: "Coton Bénin", avatar: face("Koffi"), rating: 5 },
          { quote: "La trace montre exactement quel appel a ralenti. On corrige en minutes.", name: "Nadia Houngbo", role: "Ingénieure", company: "Banque du Golfe", avatar: face("Nadia") },
          { quote: "Installé en une après-midi, adapté à notre thème sans retouche.", name: "Yao Adjovi", role: "Développeur", company: "Ganvié Tours", avatar: face("Yao"), rating: 4 },
          { quote: "Le support répond vite et en français.", name: "Fatou Diallo", role: "Opérations", company: "Marché Dantokpa", avatar: face("Fatou") },
        ]}
      />
    </div>
  );
}

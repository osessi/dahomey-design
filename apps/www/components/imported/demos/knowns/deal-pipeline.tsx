"use client";

/**
 * Deal pipeline demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { DealPipeline, type Deal, type PipelineStage } from "@/registry/dahomey/knowns/blocks/crm/deal-pipeline";
import { face } from "./_kit";

const stages: PipelineStage[] = [
  { id: "piste", title: "Piste", probability: 0.1, tone: "neutral" },
  { id: "qualifie", title: "Qualifié", probability: 0.25, tone: "info" },
  { id: "proposition", title: "Proposition", probability: 0.5, tone: "accent" },
  { id: "negociation", title: "Négociation", probability: 0.75, tone: "warning" },
  { id: "gagne", title: "Gagné", probability: 1, tone: "success", locked: true },
];

const INITIAL: Deal[] = [
  { id: "d1", stage: "piste", title: "Renouvellement annuel", company: "Atlantique Fret", amount: 12_800, close: "2026-12-20", owner: "Koffi Mensah", ownerSrc: face("Koffi") },
  { id: "d2", stage: "piste", title: "Pilote 3 mois", company: "Ganvié Tours", amount: 4_200, close: "2027-01-15", owner: "Aïcha Bello", ownerSrc: face("Aicha") },
  { id: "d3", stage: "qualifie", title: "Licences équipe", company: "Porto-Novo Imprim", amount: 18_400, close: "2026-12-09", owner: "Koffi Mensah", ownerSrc: face("Koffi") },
  { id: "d4", stage: "proposition", title: "Déploiement 40 sièges", company: "Banque du Golfe", amount: 46_000, close: "2026-12-06", owner: "Nadia Houngbo", ownerSrc: face("Nadia") },
  { id: "d5", stage: "proposition", title: "Support prioritaire", company: "Atlantique Dentaire", amount: 6_900, close: "2026-11-30", owner: "Aïcha Bello", ownerSrc: face("Aicha") },
  { id: "d6", stage: "negociation", title: "Contrat cadre", company: "Coton Bénin", amount: 72_500, close: "2026-12-18", owner: "Nadia Houngbo", ownerSrc: face("Nadia") },
  { id: "d7", stage: "gagne", title: "Extension API", company: "Marché Dantokpa", amount: 9_600, owner: "Koffi Mensah", ownerSrc: face("Koffi") },
];

export default function Demo() {
  const [deals, setDeals] = useState(INITIAL);
  return (
    <div className="w-[980px]">
      <DealPipeline title="Ventes" stages={stages} deals={deals} onDealsChange={setDeals} today="2026-12-04" />
    </div>
  );
}

"use client";

/**
 * Announcement pill demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AnnouncementPill } from "@/registry/dahomey/knowns/blocks/site/announcement-pill";
import { HeroCentered } from "@/registry/dahomey/knowns/blocks/marketing/hero";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <HeroCentered
        as="h2"
        eyebrow={
          <AnnouncementPill
            text="La relecture des exécutions est arrivée"
            card={{
              title: "Relecture des exécutions",
              date: "2026-11-18",
              description: "Ouvrez n'importe quelle exécution terminée et parcourez-la étape par étape.",
              items: ["Avancer par étape ou par temps", "Aller droit à l'appel d'outil en échec", "Partager un lien qui s'ouvre à cette étape"],
              link: { label: "Lire les nouveautés", href: "#" },
            }}
          />
        }
        title="Chaque exécution d'agent, consignée"
        lead="Tracez, rejouez et partagez ce que vos agents ont fait, étape par étape."
        primary={{ label: "Commencer gratuitement", href: "#" }}
      />
    </div>
  );
}

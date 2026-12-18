"use client";

/**
 * Announcement bar demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AnnouncementBar } from "@/registry/dahomey/knowns/blocks/site/announcement-bar";

export default function Demo() {
  return (
    <div className="grid w-[1100px] gap-4">
      <AnnouncementBar id="demo-replays" action={{ label: "Lire l'annonce", href: "#" }}>
        La relecture des exécutions est arrivée.
      </AnnouncementBar>
      <AnnouncementBar id="demo-offre" tone="accent" countdown={{ end: "2027-01-15T23:59:00Z", label: "Fin dans" }} action={{ label: "−30 % sur l'offre Équipe", href: "#" }}>
        Offre de rentrée : toutes les formules à −30 %.
      </AnnouncementBar>
    </div>
  );
}

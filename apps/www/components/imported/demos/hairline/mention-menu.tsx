"use client";

/**
 * Mentions and commands demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: « @ » lists files, « / » lists commands.
import { MentionInput } from "@/registry/dahomey/hairline/mention-menu";
import "./_sounds";

const files = [
  { id: "brief", label: "brief-lancement.pdf", description: "Mis à jour hier" },
  { id: "roadmap", label: "feuille-de-route.md", description: "Équipe produit" },
  { id: "chiffres", label: "ventes-t3.csv", description: "4 812 lignes" },
];
const commands = [
  { id: "resume", label: "Résumer", description: "Les points clés du fil" },
  { id: "traduire", label: "Traduire", description: "Vers l'anglais" },
  { id: "tableau", label: "Tableau", description: "Mettre en tableau" },
];

export default function Demo() {
  return (
    <div className="w-[480px] max-w-full">
      <MentionInput
        placeholder="Écrivez, tapez @ pour un fichier ou / pour une commande"
        triggers={[
          { char: "@", label: "Fichiers", items: files },
          { char: "/", label: "Commandes", items: commands, startOnly: true, variant: "command" },
        ]}
      />
    </div>
  );
}

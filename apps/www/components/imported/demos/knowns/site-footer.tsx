"use client";

/**
 * Site footer demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { SiteFooter } from "@/registry/dahomey/knowns/blocks/site/site-footer";

const columns = [
  { title: "Produit", links: [{ label: "Tarifs", href: "#" }, { label: "Nouveautés", href: "#" }, { label: "Feuille de route", href: "#" }] },
  { title: "Ressources", links: [{ label: "Documentation", href: "#" }, { label: "Guides", href: "#" }, { label: "Blog", href: "#" }] },
  { title: "Société", links: [{ label: "À propos", href: "#" }, { label: "Contact", href: "#" }] },
];

export default function Demo() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");
  return (
    <div className="w-[1200px]">
      <SiteFooter
        brand={<span className="font-semibold tracking-tight">Dahomey</span>}
        blurb="Des agents en qui votre équipe a confiance."
        columns={columns}
        newsletter={{ onSubscribe: async () => {} }}
        status={{ state: "operational", href: "#" }}
        theme={{ value: theme, onChange: setTheme }}
        copyright="© 2026 Dahomey"
        legal={[{ label: "Confidentialité", href: "#" }, { label: "Conditions", href: "#" }]}
      />
    </div>
  );
}

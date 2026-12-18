"use client";

/**
 * Search results demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { SearchResults } from "@/registry/dahomey/knowns/blocks/content/search-results";

const ALL = [
  { id: "1", type: "docs", title: "Demande d'accord", excerpt: "Les demandes d'un agent en attente d'une décision humaine, avec Autoriser et Refuser au clavier.", href: "#", crumbs: ["Composants", "Revue"] },
  { id: "2", type: "docs", title: "Magasin d'exécution", excerpt: "Un petit magasin qui transforme les événements d'un agent en un instantané lu par chaque vue.", href: "#", crumbs: ["Guides"] },
  { id: "3", type: "blog", title: "Des demandes d'accord qu'on lit vraiment", excerpt: "Une phrase, la commande exacte, deux boutons.", href: "#" },
  { id: "4", type: "changelog", title: "3.2.0 : des plans que l'on peut autoriser", excerpt: "L'agent propose son plan ; vous l'autorisez avant qu'il ne commence.", href: "#" },
];

export default function Demo() {
  const [query, setQuery] = useState("accord");
  const results = ALL.filter((r) => `${r.title} ${r.excerpt}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="w-[860px]">
      <SearchResults
        query={query}
        onQueryChange={setQuery}
        results={results}
        timeMs={42}
        types={[
          { value: "docs", label: "Documentation" },
          { value: "blog", label: "Blog" },
          { value: "changelog", label: "Nouveautés" },
        ]}
        suggestions={["Demande d'accord", "Magasin d'exécution", "Webhooks"]}
      />
    </div>
  );
}

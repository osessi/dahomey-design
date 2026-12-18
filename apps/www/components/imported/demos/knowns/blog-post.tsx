"use client";

/**
 * Blog post demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BlogPost } from "@/registry/dahomey/knowns/blocks/content/blog-post";
import { face, POSTS } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <BlogPost
        title="Montrer le travail des agents pendant qu'il se fait"
        lead="Pourquoi nous avons arrêté de cacher l'exécution derrière un indicateur de chargement."
        author={{ name: "Aïcha Bello", avatar: face("Aicha") }}
        date="2026-11-04"
        tags={["Agents", "Conception"]}
        cover={{ alt: "", hue: 24 }}
        blocks={[
          { type: "h2", text: "Ce que les gens veulent savoir" },
          { type: "p", text: "Nous avons interrogé trente équipes. Toutes posaient la même question : que fait l'agent, là, maintenant ?" },
          { type: "callout", tone: "tip", title: "Commencer petit", text: "Une ligne d'état vaut mieux qu'un tableau de bord que personne n'ouvre." },
          { type: "h2", text: "Trois vues suffisent" },
          { type: "ul", items: ["Le plan, coché au fil de l'eau", "Les appels d'outils, repliés", "Les demandes d'accord, au clavier"] },
          { type: "table", head: ["Vue", "Répond à"], rows: [["Plan", "Que va-t-il faire ?"], ["Trace", "Qu'a-t-il fait ?"], ["Accord", "Puis-je le laisser faire ?"]] },
        ]}
        related={POSTS.slice(1, 4)}
      />
    </div>
  );
}

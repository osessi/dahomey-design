"use client";

/**
 * Variables d'environnement demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Env } from "@/registry/dahomey/mdxcn/env/env";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Env>
        <pre>
          <code className="language-bash">{`# Connexion à la base Postgres. Obligatoire.
      DATABASE_URL=postgres://localhost:5432/app
      
      # Origine des liens absolus
      SITE_URL=https://atelier-lagune.example
      
      # Laisser vide pour couper la mesure d'audience
      ANALYTICS_ID=
      `}</code>
        </pre>
      </Env>
    </div>
  );
}

"use client";

/**
 * Route d'API demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Endpoint } from "@/registry/dahomey/mdxcn/endpoint/endpoint";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Endpoint>
        <p>GET /api/v1/composants/:slug</p>
        <p>Un composant du catalogue, avec ses propriétés.</p>
        <table>
          <thead>
            <tr>
              <th>Paramètre</th>
              <th>Type</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>slug</strong>
              </td>
              <td>string</td>
              <td>
                Nom dans le registre, par exemple <code>graph-table</code>
              </td>
            </tr>
          </tbody>
        </table>
        <pre>
          <code className="language-bash">{`$ curl https://atelier-lagune.example/api/v1/composants/graph-meter
      `}</code>
        </pre>
        <pre>
          <code className="language-json">{`{ "slug": "graph-meter", "name": "GraphMeter", "props": [ … ] }
      `}</code>
        </pre>
      </Endpoint>
    </div>
  );
}

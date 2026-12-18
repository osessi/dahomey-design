"use client";

/**
 * Facture en caractères demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphInvoice } from "@/registry/dahomey/mdxcn/graph-invoice/graph-invoice";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphInvoice from="Atelier Lagune" title="FACTURE 0041" to="Atlantique Fret">
        <ul>
          <li>N°: 0041</li>
          <li>Émise: 12 mars 2026</li>
          <li>Échéance: 11 avril 2026</li>
        </ul>
        <table>
          <thead>
            <tr>
              <th>Désignation</th>
              <th>Qté</th>
              <th>Prix</th>
              <th>Montant</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Système de design</td>
              <td>1</td>
              <td>4200</td>
              <td>4200</td>
            </tr>
            <tr>
              <td>Passe d'animation</td>
              <td>1</td>
              <td>1800</td>
              <td>1800</td>
            </tr>
            <tr>
              <td>Réécriture de la doc</td>
              <td>8 h</td>
              <td>180</td>
              <td>1440</td>
            </tr>
          </tbody>
        </table>
        <p>
          <strong>Montant dû</strong> 7440 €
        </p>
        <p>Paiement à 30 jours, par virement sur le compte habituel.</p>
      </GraphInvoice>
    </div>
  );
}

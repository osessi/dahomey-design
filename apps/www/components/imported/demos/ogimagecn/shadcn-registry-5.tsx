"use client";

/**
 * Carte de modèles de sites demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShadcnRegistry5 } from "@/registry/dahomey/ogimagecn/og/shadcn-registry-5";

const props = {
  "description": "Construits avec React, TypeScript, Tailwind CSS et Motion.",
  "logo": "",
  "name": "Atelier Lagune",
  "title": "Modèles de sites modernes"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><ShadcnRegistry5 {...props} /></div>;
}

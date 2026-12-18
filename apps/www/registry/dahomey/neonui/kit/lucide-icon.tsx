/**
 * Lucide icon (Dahomey), from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

/** Any icon that takes lucide's props: a lucide icon, or Dahomey's rosette. */
export type IconComponent = ComponentType<LucideProps>;

/** Renders the icon it is given (the source passed icon data to one component; the same shape). */
export function LucideIcon({ icon: Icon, ...props }: LucideProps & { icon: IconComponent }) {
  return <Icon aria-hidden="true" {...props} />;
}

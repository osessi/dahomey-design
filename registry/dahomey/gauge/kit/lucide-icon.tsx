/**
 * Lucide icon (Dahomey), from Gauge UI (https://www.gauge-ui.dev).
 * Copyright (c) 2026 Thordur. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

/** Any icon that takes lucide's props. */
export type IconComponent = ComponentType<LucideProps>;

/** Renders the icon it is given (the source passed icon data to one component; the same shape). */
export function LucideIcon({ icon: Icon, ...props }: LucideProps & { icon: IconComponent }) {
  return <Icon aria-hidden="true" {...props} />;
}

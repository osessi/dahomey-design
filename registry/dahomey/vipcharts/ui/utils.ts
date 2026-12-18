/**
 * Utils, from vip/ui charts (https://vip-ui.dev/charts).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type CnOptions, cn as mergeClasses } from "../kit/tv";

export function cn(...classes: CnOptions): string {
  return mergeClasses(...classes) ?? "";
}

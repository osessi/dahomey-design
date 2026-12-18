/**
 * Link Badge, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowUpRightIcon } from "lucide-react";
import { Badge } from "@/components/dahomey/badge";

const LinkBadgeDemo = () => (
  <Badge render={<a href="#link" />} variant="link">
    Open link <ArrowUpRightIcon data-icon="inline-end" />
  </Badge>
);

export default LinkBadgeDemo;

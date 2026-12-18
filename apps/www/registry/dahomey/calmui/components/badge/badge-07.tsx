/**
 * Badge with Icon, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BadgeCheckIcon, ArrowRightIcon } from "lucide-react";
import { Badge } from "@/components/dahomey/badge";
import { Spinner } from "../../primitives/spinner";

const BadgeWithIconDemo = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Badge variant="secondary">
      <BadgeCheckIcon data-icon="inline-start" /> Verified
    </Badge>
    <Badge variant="outline">
      <Spinner data-icon="inline-start" /> Syncing
    </Badge>
    <Badge>
      Next <ArrowRightIcon data-icon="inline-end" />
    </Badge>
  </div>
);

export default BadgeWithIconDemo;

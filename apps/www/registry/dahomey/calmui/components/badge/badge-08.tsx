/**
 * Badge with Status Dot, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Badge } from "@/components/dahomey/badge";

const statuses = [
  { label: "Online", dotClassName: "bg-brand-3" },
  { label: "Away", dotClassName: "bg-primary" },
  { label: "Offline", dotClassName: "bg-muted-foreground" },
];

const StatusDotBadgeDemo = () => (
  <div className="flex flex-wrap items-center gap-2">
    {statuses.map((status) => (
      <Badge key={status.label} variant="outline">
        <span
          aria-hidden="true"
          className={`size-2 rounded-full ${status.dotClassName}`}
          data-icon="inline-start"
        />
        {status.label}
      </Badge>
    ))}
  </div>
);

export default StatusDotBadgeDemo;

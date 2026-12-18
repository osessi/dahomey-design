"use client";

/**
 * Meteor Orbit demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Boxes, Bot, Cloud, Code2, Cpu, Database, GitBranch, Globe, Lock, Server, Webhook, Zap } from "lucide-react";
import { MeteorOrbit } from "@/registry/dahomey/glint/meteor-orbit";

const items = [
  { label: "Database", icon: <Database /> },
  { label: "Cloud", icon: <Cloud /> },
  { label: "Compute", icon: <Cpu /> },
  { label: "Code", icon: <Code2 /> },
  { label: "Git", icon: <GitBranch /> },
  { label: "Auth", icon: <Lock /> },
  { label: "Edge", icon: <Zap /> },
  { label: "CDN", icon: <Globe /> },
  { label: "Servers", icon: <Server /> },
  { label: "Webhooks", icon: <Webhook /> },
  { label: "Packages", icon: <Boxes /> },
  { label: "AI", icon: <Bot /> },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <MeteorOrbit items={items} {...p}>
      <div className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-3/40 to-brand-3 shadow-[0_0_40px_-4px_rgba(163,230,53,.6)]">
        <svg viewBox="0 0 24 24" className="size-8 fill-foreground/80" aria-label="Glint">
          <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
        </svg>
      </div>
    </MeteorOrbit>
  );
}

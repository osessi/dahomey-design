"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Bot3D, type Bot3DAccessory, type Bot3DEyes, type Bot3DKind } from "@/components/dahomey/bot-3d/bot-3d";
import { Orb } from "@/components/dahomey/orb/orb";

export type AgentStatus = "online" | "busy" | "offline";

export type Agent = {
  id: string;
  name: string;
  /** What it does, in a few words. */
  role: string;
  description?: string;
  /** `orb`: Ifa's live orb. Otherwise a 3D bot body, with its eyes and accessory. */
  avatar: { type: "orb" } | { type: "bot"; kind: Bot3DKind; eyes?: Bot3DEyes; accessory?: Bot3DAccessory; color?: string };
  status?: AgentStatus;
  /** What it can do: tools, skills. */
  skills?: string[];
  /** The model behind it, shown in mono. */
  model?: string;
  /** Languages it speaks: « fr », « fon »… */
  languages?: string[];
};

export type AgentActivity = "idle" | "listening" | "thinking" | "speaking";

export const STATUS_LABEL: Record<AgentStatus, string> = { online: "Disponible", busy: "Occupé", offline: "Hors ligne" };

export function StatusDot({ status, className }: { status: AgentStatus; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        status === "online" ? "bg-[color-mix(in_oklab,var(--brand-3)_80%,var(--foreground))]" : status === "busy" ? "bg-primary" : "bg-muted-foreground/50",
        className,
      )}
    />
  );
}

/**
 * An agent's face: Ifa's orb (one WebGL canvas) or a 3D bot (every bot on the page shares
 * one renderer, so a list of them stays light). Decorative unless `label` is given.
 */
export function AgentAvatar({ agent, size = 40, activity = "idle", level, followPointer = false, label, className }: { agent: Agent; size?: number; activity?: AgentActivity; level?: number | (() => number); followPointer?: boolean; label?: string; className?: string }) {
  const a = agent.avatar;
  if (a.type === "orb") {
    const state = activity === "idle" ? "sleeping" : activity;
    return <Orb state={state} size={size} followPointer={followPointer} label={label} level={typeof level === "function" ? level : level === undefined ? undefined : () => level} className={className} />;
  }
  return <Bot3D kind={a.kind} eyes={a.eyes} accessory={a.accessory} color={a.color} state={activity} level={level} size={size} followPointer={followPointer} label={label} className={className} />;
}

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AI_CSS, AiIcon, AiRosette } from "@/components/dahomey/ai/ai-icons";
import { AgentAvatar, STATUS_LABEL, StatusDot, type Agent, type AgentActivity } from "@/components/dahomey/ai/agent-avatar";

export type AgentCardProps = {
  agent: Agent;
  /** Marked as the chosen one: 2 px outline and the « Actif » rosette. */
  selected?: boolean;
  /** Makes the whole card a choice (a radio in a group, or a button). */
  onSelect?: (agent: Agent) => void;
  /** « Discuter »: the primary action. */
  onChat?: (agent: Agent) => void;
  /** « Appeler »: a voice call, when the agent speaks. */
  onCall?: (agent: Agent) => void;
  /** What the avatar does; by default it listens while the card is hovered or focused. */
  activity?: AgentActivity;
  className?: string;
};

/**
 * An agent, presented: its living 3D face (a bot or Ifa's orb) in a tinted well that wakes
 * when you come near, its name, role and availability, what it can do, the model and
 * languages behind it, and the actions to talk to it.
 */
export function AgentCard({ agent, selected = false, onSelect, onChat, onCall, activity, className }: AgentCardProps) {
  const [near, setNear] = React.useState(false);
  const live: AgentActivity = activity ?? (near ? "listening" : "idle");
  const titleId = React.useId();
  const status = agent.status ?? "online";
  return (
    <article
      aria-labelledby={titleId}
      data-slot="agent-card"
      data-selected={selected || undefined}
      onPointerEnter={() => setNear(true)}
      onPointerLeave={() => setNear(false)}
      onFocus={() => setNear(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setNear(false)}
      className={cn(
        "group/agent relative flex w-full max-w-[340px] flex-col gap-3 rounded-xl bg-[var(--surface-1,var(--card))] p-2.5 transition-shadow duration-200 motion-reduce:transition-none",
        selected ? "shadow-[0_0_0_2px_var(--primary)]" : "hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_12%,transparent)]",
        className,
      )}
    >
      <style>{AI_CSS}</style>
      <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-[9px] bg-[var(--surface-2,var(--muted))]">
        <AgentAvatar agent={agent} size={112} activity={live} followPointer={near} />
        <span className="absolute top-2.5 left-2.5 inline-flex h-6 items-center gap-1.5 rounded-full bg-[color-mix(in_oklab,var(--background)_70%,transparent)] px-2 text-[11.5px] font-medium">
          <StatusDot status={status} />
          {STATUS_LABEL[status]}
        </span>
        {selected && (
          <span className="absolute top-2.5 right-2.5 inline-flex h-6 items-center gap-1 rounded-full bg-[color-mix(in_oklab,var(--background)_70%,transparent)] pr-2 pl-1 text-[11.5px] font-medium">
            <AiRosette size={16} />
            Actif
          </span>
        )}
      </div>
      <div className="grid gap-1 px-1.5">
        <h3 id={titleId} className="text-[17px] leading-tight font-semibold tracking-[-0.015em]">
          {onSelect ? (
            <button type="button" aria-pressed={selected} onClick={() => onSelect(agent)} className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring">
              {agent.name}
            </button>
          ) : (
            agent.name
          )}
        </h3>
        <p className="text-[13px] text-muted-foreground">{agent.role}</p>
        {agent.description && <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-foreground/80">{agent.description}</p>}
      </div>
      {agent.skills && agent.skills.length > 0 && (
        <ul aria-label="Compétences" className="flex flex-wrap gap-1 px-1.5">
          {agent.skills.map((s) => (
            <li key={s} className="rounded-[5px] bg-[var(--surface-2,var(--muted))] px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              {s}
            </li>
          ))}
        </ul>
      )}
      {(agent.model || agent.languages?.length) && (
        <dl className="flex flex-wrap gap-x-4 gap-y-1 px-1.5 font-mono text-[11px]">
          {agent.model && (
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground">modèle</dt>
              <dd>{agent.model}</dd>
            </div>
          )}
          {agent.languages?.length ? (
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground">langues</dt>
              <dd>{agent.languages.join(" · ")}</dd>
            </div>
          ) : null}
        </dl>
      )}
      {(onChat || onCall) && (
        <div className="relative z-[1] mt-auto flex gap-1.5 p-0.5 pt-1">
          {onChat && (
            <button
              type="button"
              disabled={status === "offline"}
              onClick={() => onChat(agent)}
              className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-3 text-[13.5px] font-medium text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 motion-reduce:transition-none"
            >
              <AiIcon name="chat" />
              Discuter
            </button>
          )}
          {onCall && (
            <button
              type="button"
              aria-label={`Appeler ${agent.name}`}
              disabled={status === "offline"}
              onClick={() => onCall(agent)}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--surface-3,var(--accent))] px-3 text-[13.5px] font-medium outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_14%,var(--surface-2,var(--muted)))] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 motion-reduce:transition-none"
            >
              <AiIcon name="phone" />
              Appeler
            </button>
          )}
        </div>
      )}
    </article>
  );
}

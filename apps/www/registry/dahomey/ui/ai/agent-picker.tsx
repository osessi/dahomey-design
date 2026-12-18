"use client";

import { Popover } from "@base-ui/react/popover";
import * as React from "react";
import { cn } from "@/lib/utils";
import { moveActive } from "@/components/dahomey/ai/ai-core";
import { AI_CSS, AiIcon, AiRosette } from "@/components/dahomey/ai/ai-icons";
import { AgentAvatar, STATUS_LABEL, StatusDot, type Agent } from "@/components/dahomey/ai/agent-avatar";

export type AgentPickerProps = {
  agents: Agent[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string, agent: Agent) => void;
  /** The trigger's look: `compact` in a toolbar, `field` as a full-width form control. */
  variant?: "compact" | "field";
  /** Show the chosen agent's card next to the list (from 560 px of room). Default true. */
  preview?: boolean;
  /** The trigger without the agent's face (when the face is already shown next to it). */
  hideAvatar?: boolean;
  className?: string;
};

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

/**
 * Choose who answers: a trigger with the agent's live face, a popover with a search, the
 * agents as a list (arrows, Enter, typed letters filter) with their availability, and the
 * highlighted one presented on the side, bigger, with what it can do.
 */
export function AgentPicker({ agents, value, defaultValue, onValueChange, variant = "compact", preview = true, hideAvatar = false, className }: AgentPickerProps) {
  const [inner, setInner] = React.useState(defaultValue ?? agents[0]?.id);
  const current = agents.find((a) => a.id === (value ?? inner)) ?? agents[0];
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const shown = agents.filter((a) => !query || fold(`${a.name} ${a.role} ${(a.skills ?? []).join(" ")}`).includes(fold(query)));
  const highlighted = shown[Math.min(active, shown.length - 1)];

  const choose = (a: Agent) => {
    if (a.status === "offline") return;
    setInner(a.id);
    onValueChange?.(a.id, a);
    setOpen(false);
  };

  if (!current) return null;
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setQuery("");
          setActive(Math.max(0, agents.findIndex((a) => a.id === current?.id)));
        }
        setOpen(next);
      }}
    >
      <style>{AI_CSS}</style>
      <Popover.Trigger
        className={cn(
          "inline-flex cursor-pointer items-center gap-2 rounded-md text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] motion-reduce:transition-none",
          variant === "compact" ? cn("h-8 pr-2 hover:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)]", hideAvatar ? "pl-2" : "pl-1") : "h-12 w-full rounded-lg bg-[var(--surface-2,var(--muted))] pr-3 pl-1.5 text-left hover:bg-[var(--surface-3,var(--accent))]",
          className,
        )}
      >
        {!hideAvatar && (
          <span className={cn("inline-flex items-center justify-center overflow-hidden rounded-full bg-[var(--surface-3,var(--accent))]", variant === "compact" ? "size-6" : "size-9")}>
            <AgentAvatar agent={current} size={variant === "compact" ? 24 : 36} />
          </span>
        )}
        <span className="sr-only">Agent : </span>
        {variant === "compact" ? (
          current.name
        ) : (
          <span className="grid min-w-0 flex-1">
            <span className="truncate text-[13.5px] font-medium">{current.name}</span>
            <span className="truncate text-[12px] font-normal text-muted-foreground">{current.role}</span>
          </span>
        )}
        <AiIcon name="chevronDown" className="size-3 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" align="start" sideOffset={8} collisionPadding={12} className="z-50 outline-none">
          <Popover.Popup
            initialFocus={false}
            className={cn(
              "flex max-h-[min(440px,var(--available-height))] w-[min(300px,calc(100vw-24px))] origin-(--transform-origin) overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-[0_12px_40px_rgb(0_0_0/0.28)] ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
              preview && "sm:w-[560px]",
            )}
          >
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-center gap-2 px-3 pt-3 pb-2">
                <AiIcon name="search" className="size-3.5 text-muted-foreground" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => (setQuery(e.target.value), setActive(0))}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                      e.preventDefault();
                      setActive((i) => moveActive(Math.min(i, shown.length - 1), e.key === "ArrowDown" ? 1 : -1, shown.length));
                    } else if (e.key === "Enter" && highlighted) {
                      e.preventDefault();
                      choose(highlighted);
                    }
                  }}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-activedescendant={highlighted ? `${listId}-${highlighted.id}` : undefined}
                  aria-label="Chercher un agent"
                  placeholder="Chercher un agent"
                  className="h-7 min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-muted-foreground"
                />
              </div>
              <ul id={listId} role="listbox" aria-label="Agents" className="min-h-0 flex-1 overflow-y-auto p-1.5 pt-0">
                {shown.length === 0 && (
                  <li role="presentation" className="px-2.5 py-4 text-center text-[13px] text-muted-foreground">
                    Aucun agent « {query} »
                  </li>
                )}
                {shown.map((a, i) => {
                  const status = a.status ?? "online";
                  return (
                    <li
                      key={a.id}
                      id={`${listId}-${a.id}`}
                      role="option"
                      aria-selected={a === highlighted}
                      aria-disabled={status === "offline" || undefined}
                      onPointerMove={() => setActive(i)}
                      onClick={() => choose(a)}
                      className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 aria-disabled:cursor-not-allowed aria-disabled:opacity-55 aria-selected:bg-[var(--surface-2,var(--muted))]"
                    >
                      <span className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[var(--surface-3,var(--accent))]">
                        <AgentAvatar agent={a} size={40} activity={a === highlighted && status !== "offline" ? "listening" : "idle"} />
                      </span>
                      <span className="grid min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-[13.5px] font-medium">
                          <span className="truncate">{a.name}</span>
                          <StatusDot status={status} />
                          <span className="sr-only">{STATUS_LABEL[status]}</span>
                        </span>
                        <span className="truncate text-[12px] text-muted-foreground">{a.role}</span>
                      </span>
                      {a.id === current.id && <AiRosette size={16} />}
                    </li>
                  );
                })}
              </ul>
            </div>
            {preview && highlighted && (
              <div aria-hidden="true" className="hidden w-[236px] shrink-0 flex-col gap-3 bg-[var(--surface-1,var(--card))] p-3 sm:flex">
                <div className="grid aspect-square place-items-center rounded-lg bg-[var(--surface-2,var(--muted))]">
                  <AgentAvatar agent={highlighted} size={150} activity={(highlighted.status ?? "online") === "offline" ? "idle" : "speaking"} />
                </div>
                <div className="grid gap-1">
                  <span className="text-[15px] font-semibold">{highlighted.name}</span>
                  <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                    <StatusDot status={highlighted.status ?? "online"} />
                    {STATUS_LABEL[highlighted.status ?? "online"]}
                    {highlighted.model && <span className="font-mono">· {highlighted.model}</span>}
                  </span>
                  {highlighted.description && <p className="mt-1 line-clamp-4 text-[12.5px] leading-relaxed text-foreground/80">{highlighted.description}</p>}
                </div>
                {highlighted.skills && (
                  <ul className="flex flex-wrap gap-1">
                    {highlighted.skills.slice(0, 5).map((s) => (
                      <li key={s} className="rounded-[5px] bg-[var(--surface-2,var(--muted))] px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

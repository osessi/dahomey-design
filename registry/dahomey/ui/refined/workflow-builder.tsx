"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";
import { fold, insertAt, moveItem } from "@/components/dahomey/refined/screens-core";

export type ModuleField = { key: string; label: string; type: "text" | "number" | "select"; options?: string[]; placeholder?: string };
export type WorkflowModule = {
  id: string;
  category: string;
  title: string;
  description?: string;
  /** Triggers can only start a flow. */ trigger?: boolean;
  fields?: ModuleField[];
};
export type WorkflowNode = { id: string; module: string; config: Record<string, string> };

const TEXT = {
  fr: {
    flow: "Étapes de l'automatisation",
    add: "Ajouter une étape",
    addAt: (n: number) => `Ajouter une étape après l'étape ${n}`,
    search: "Chercher un module",
    close: "Fermer",
    none: "Aucun module ne correspond.",
    config: "Réglages",
    pick: "Choisis une étape pour la régler.",
    up: "Monter",
    down: "Descendre",
    remove: "Supprimer l'étape",
    keys: "Alt + flèches pour déplacer, Suppr pour retirer.",
    step: (n: number) => `Étape ${n}`,
    start: "Déclencheur",
    missing: (n: number) => (n === 1 ? "1 réglage à compléter" : `${n} réglages à compléter`),
    ready: "Prête",
    moved: (t: string, n: number) => `${t} déplacée en position ${n}`,
    removed: (t: string) => `${t} supprimée`,
    added: (t: string) => `${t} ajoutée`,
  },
  en: {
    flow: "Automation steps",
    add: "Add a step",
    addAt: (n: number) => `Add a step after step ${n}`,
    search: "Search a module",
    close: "Close",
    none: "No module matches.",
    config: "Settings",
    pick: "Choose a step to set it up.",
    up: "Move up",
    down: "Move down",
    remove: "Delete the step",
    keys: "Alt + arrows to move, Delete to remove.",
    step: (n: number) => `Step ${n}`,
    start: "Trigger",
    missing: (n: number) => (n === 1 ? "1 setting to fill" : `${n} settings to fill`),
    ready: "Ready",
    moved: (t: string, n: number) => `${t} moved to position ${n}`,
    removed: (t: string) => `${t} deleted`,
    added: (t: string) => `${t} added`,
  },
};

/** The fields of a node's module left empty. */
export function missingFields(node: WorkflowNode, modules: WorkflowModule[]): string[] {
  const mod = modules.find((m) => m.id === node.module);
  return (mod?.fields ?? []).filter((f) => !(node.config[f.key] ?? "").trim()).map((f) => f.key);
}

/**
 * An automation builder without a graph library: the flow is a column of steps, a trigger first,
 * joined by a rail. A « + » between two steps opens the module picker in place (search, grouped
 * by category); a step opens its settings beside the flow, built from its module's fields. Each
 * step says whether it is ready. Steps move with Alt + arrows (or their buttons) and go with
 * Delete; every change is announced. Controlled: you keep the nodes.
 */
export function WorkflowBuilder({
  modules,
  nodes,
  onChange,
  locale = "fr",
  className,
}: {
  modules: WorkflowModule[];
  nodes: WorkflowNode[];
  onChange: (nodes: WorkflowNode[]) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const uid = React.useId();
  const pid = uid.replace(/[^\w-]/g, "");
  const [selected, setSelected] = React.useState<string | null>(nodes[0]?.id ?? null);
  const [picker, setPicker] = React.useState<number | null>(null);
  const [query, setQuery] = React.useState("");
  const [news, setNews] = React.useState("");
  const nodeRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const plusRefs = React.useRef(new Map<number, HTMLButtonElement>());
  const mod = (id: string) => modules.find((m) => m.id === id);
  const node = nodes.find((n) => n.id === selected) ?? null;
  const nodeMod = node ? mod(node.module) : undefined;

  const focusNode = (id: string) => requestAnimationFrame(() => nodeRefs.current.get(id)?.focus());

  const move = (index: number, by: -1 | 1) => {
    const target = index + by;
    // The trigger stays first.
    if (target < 0 || target >= nodes.length || (mod(nodes[0]?.module)?.trigger && (index === 0 || target === 0))) return;
    onChange(moveItem(nodes, index, target));
    setNews(t.moved(mod(nodes[index].module)?.title ?? "", target + 1));
    focusNode(nodes[index].id);
  };
  const remove = (index: number) => {
    const n = nodes[index];
    onChange(nodes.filter((x) => x.id !== n.id));
    setNews(t.removed(mod(n.module)?.title ?? ""));
    const next = nodes[index + 1] ?? nodes[index - 1];
    setSelected(next?.id ?? null);
    if (next) focusNode(next.id);
  };
  const add = (after: number, m: WorkflowModule) => {
    const id = `${m.id}-${Date.now().toString(36)}`;
    onChange(insertAt(nodes, after + 1, { id, module: m.id, config: {} }));
    setNews(t.added(m.title));
    setPicker(null);
    setQuery("");
    setSelected(id);
    focusNode(id);
  };
  const closePicker = (at: number) => {
    setPicker(null);
    setQuery("");
    requestAnimationFrame(() => plusRefs.current.get(at)?.focus());
  };

  const choices = modules.filter((m) => !m.trigger && (!query.trim() || fold(`${m.title} ${m.category} ${m.description ?? ""}`).includes(fold(query.trim()))));
  const groups = [...new Set(choices.map((m) => m.category))];

  const plus = (at: number) =>
    picker === at ? (
      <div
        role="dialog"
        aria-label={t.add}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            closePicker(at);
          }
        }}
        className="relative z-10 my-2 w-full rounded-xl bg-[var(--popover,var(--card))] p-2 shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent),0_16px_40px_-16px_rgb(0_0_0/0.4)]"
      >
        <div className="flex items-center gap-1">
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.search}
            placeholder={t.search}
            className="h-8 min-w-0 flex-1 rounded-md bg-[var(--surface-2,var(--muted))] px-2.5 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="button"
            aria-label={t.close}
            onClick={() => closePicker(at)}
            className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:text-foreground", FOCUS)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
              <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="mt-2 grid max-h-[240px] gap-2 overflow-auto">
          {groups.map((g) => (
            <div key={g} role="group" aria-label={g}>
              <p className="px-1.5 pb-1 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase">{g}</p>
              <div className="grid gap-px">
                {choices
                  .filter((m) => m.category === g)
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => add(at, m)}
                      className={cn("grid rounded-md px-2 py-1.5 text-left hover:bg-[var(--surface-2,var(--muted))]", FOCUS)}
                    >
                      <span className="text-[13px] font-medium">{m.title}</span>
                      {m.description ? <span className="text-[11.5px] text-muted-foreground">{m.description}</span> : null}
                    </button>
                  ))}
              </div>
            </div>
          ))}
          {!choices.length ? <p className="px-1.5 py-2 text-[12.5px] text-muted-foreground">{t.none}</p> : null}
        </div>
      </div>
    ) : (
      <button
        ref={(el) => {
          if (el) plusRefs.current.set(at, el);
        }}
        type="button"
        aria-label={at < 0 ? t.add : t.addAt(at + 1)}
        onClick={() => setPicker(at)}
        className={cn(
          "relative z-10 grid size-6 place-items-center rounded-full bg-[var(--surface-1,var(--card))] text-muted-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_18%,transparent)] hover:bg-primary hover:text-primary-foreground hover:shadow-none",
          FOCUS,
        )}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
          <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    );

  return (
    <div className={cn("@container w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]", className)}>
      <div className="grid @[720px]:grid-cols-[minmax(0,1fr)_300px]">
        <div className="relative min-w-0 p-4 sm:p-6">
          {/* The canvas: a dot every 16 px. */}
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
            <pattern id={`${pid}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="color-mix(in srgb, var(--foreground) 14%, transparent)" />
            </pattern>
            <rect width="100%" height="100%" fill={`url(#${pid}-dots)`} />
          </svg>
          <ol aria-label={t.flow} aria-describedby={`${uid}-keys`} className="relative mx-auto grid max-w-[400px] justify-items-center">
            {nodes.map((n, i) => {
              const m = mod(n.module);
              const missing = missingFields(n, modules).length;
              const on = n.id === selected;
              return (
                <li key={n.id} className="grid w-full justify-items-center">
                  {i > 0 ? <span aria-hidden="true" className="h-3 w-px bg-[color-mix(in_srgb,var(--foreground)_24%,transparent)]" /> : null}
                  <button
                    ref={(el) => {
                      if (el) nodeRefs.current.set(n.id, el);
                      else nodeRefs.current.delete(n.id);
                    }}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelected(n.id)}
                    onKeyDown={(e) => {
                      if (e.altKey && e.key === "ArrowUp") {
                        e.preventDefault();
                        move(i, -1);
                      } else if (e.altKey && e.key === "ArrowDown") {
                        e.preventDefault();
                        move(i, 1);
                      } else if ((e.key === "Delete" || e.key === "Backspace") && !m?.trigger) {
                        e.preventDefault();
                        remove(i);
                      }
                    }}
                    className={cn(
                      "grid w-full grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-[var(--surface-1,var(--card))] p-3 text-left shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] transition-shadow motion-reduce:transition-none",
                      FOCUS,
                      on && "shadow-[0_0_0_1.5px_var(--primary)]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-8 place-items-center rounded-lg font-mono text-[11px] font-medium",
                        m?.trigger ? "bg-primary text-primary-foreground" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground",
                      )}
                    >
                      {m?.trigger ? (
                        <svg viewBox="0 0 16 16" className="size-3.5">
                          <path d="M9 2 4 9h4l-1 5 5-7H8z" fill="currentColor" />
                        </svg>
                      ) : (
                        String(i).padStart(2, "0")
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="sr-only">{m?.trigger ? t.start : t.step(i + 1)} : </span>
                      <span aria-hidden="true" className="block font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase">
                        {m?.trigger ? t.start : m?.category}
                      </span>
                      <span data-title="" className="block truncate text-[13.5px] font-medium">
                        {m?.title ?? n.module}
                      </span>
                      <span className="sr-only">, {missing ? t.missing(missing) : t.ready}</span>
                    </span>
                    <span aria-hidden="true" className={cn("size-2 rotate-45", missing ? "shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]" : "bg-[var(--brand-3)]")} />
                  </button>
                  <span aria-hidden="true" className="h-3 w-px bg-[color-mix(in_srgb,var(--foreground)_24%,transparent)]" />
                  {plus(i)}
                </li>
              );
            })}
            {!nodes.length ? plus(-1) : null}
          </ol>
          <p id={`${uid}-keys`} className="relative mt-4 text-center font-mono text-[10.5px] text-muted-foreground">
            {t.keys}
          </p>
        </div>

        <aside aria-label={t.config} className="border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-4 @[720px]:border-t-0 @[720px]:border-l">
          {node && nodeMod ? (
            <div className="grid gap-3">
              <div>
                <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.config}</p>
                <p className="mt-0.5 text-[15px] font-semibold">{nodeMod.title}</p>
                {nodeMod.description ? <p className="mt-0.5 text-[12.5px] text-muted-foreground">{nodeMod.description}</p> : null}
              </div>
              {(nodeMod.fields ?? []).map((f) => {
                const value = node.config[f.key] ?? "";
                const set = (v: string) => onChange(nodes.map((x) => (x.id === node.id ? { ...x, config: { ...x.config, [f.key]: v } } : x)));
                const cls = "h-9 w-full rounded-lg bg-[var(--surface-2,var(--muted))] px-2.5 text-[13px] font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring";
                return (
                  <label key={f.key} className="grid gap-1 text-[12px] font-medium">
                    {f.label}
                    {f.type === "select" ? (
                      <select value={value} onChange={(e) => set(e.target.value)} className={cls}>
                        <option value="">—</option>
                        {(f.options ?? []).map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    ) : (
                      <input type={f.type} value={value} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} className={cls} />
                    )}
                  </label>
                );
              })}
              {!nodeMod.trigger ? (
                <div className="flex gap-1 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-3">
                  {(
                    [
                      [t.up, -1, "M8 12.5v-9M4 7.5l4-4 4 4"],
                      [t.down, 1, "M8 3.5v9M4 8.5l4 4 4-4"],
                    ] as const
                  ).map(([label, by, d]) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={label}
                      onClick={() => move(nodes.indexOf(node), by)}
                      className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
                    >
                      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                        <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => remove(nodes.indexOf(node))}
                    className={cn("ml-auto h-8 rounded-md px-2.5 text-[12.5px] text-destructive hover:bg-[color-mix(in_srgb,var(--destructive)_10%,transparent)]", FOCUS)}
                  >
                    {t.remove}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-[13px] text-muted-foreground">{t.pick}</p>
          )}
        </aside>
      </div>
      <p aria-live="polite" className="sr-only">
        {news}
      </p>
    </div>
  );
}

/*
 * A framework's controls and the measures that cover them (ISO/IEC 27001, SOC 2, your own):
 * progress per control and overall, a filter by state, a search, and each control unfolding to
 * its measures, whose state can be changed in place. Data model after probo (github.com/getprobo/probo, MIT, © 2025 Probo Inc).
 */
"use client";

import { Menu } from "@base-ui/react/menu";
import * as React from "react";
import { cn } from "@/lib/utils";
import { controlProgress, filterControls, frameworkSummary, groupBySection, type Control, type ControlState, type Framework, type MeasureState } from "@/components/dahomey/compliance/compliance-core";
import { FIELD, FOCUS, Icon, LABEL, LiveRegion, Meter, PILL, ProgressRing, Rosette, Segmented, tone, useControllableState } from "@/components/dahomey/compliance/compliance-ui";

export type ControlListLabels = {
  search: string;
  searchPlaceholder: string;
  filter: string;
  all: string;
  states: Record<ControlState, string>;
  measureStates: Record<MeasureState, string>;
  measuresDone: (done: number, total: number) => string;
  overall: string;
  noMeasure: string;
  empty: string;
  evidence: (n: number) => string;
  changeState: (measure: string) => string;
  changed: (measure: string, state: string) => string;
  showing: (n: number, total: number) => string;
};

const FR: ControlListLabels = {
  search: "Chercher un contrôle ou une mesure",
  searchPlaceholder: "Chercher un contrôle, une mesure…",
  filter: "Filtrer par état",
  all: "Tous",
  states: { implemented: "En place", "in-progress": "En cours", "not-started": "À lancer", "no-measure": "Sans mesure" },
  measureStates: { implemented: "En place", "in-progress": "En cours", "not-started": "À lancer", "not-applicable": "Sans objet" },
  measuresDone: (d, t) => `${d} sur ${t} mesure${t > 1 ? "s" : ""} en place`,
  overall: "Avancement des mesures",
  noMeasure: "Aucune mesure ne couvre encore ce contrôle.",
  empty: "Aucun contrôle ne correspond.",
  evidence: (n) => `${n} preuve${n > 1 ? "s" : ""}`,
  changeState: (m) => `État de « ${m} »`,
  changed: (m, s) => `« ${m} » : ${s}`,
  showing: (n, t) => `${n} contrôle${n > 1 ? "s" : ""} sur ${t}`,
};

const EN: ControlListLabels = {
  search: "Search a control or a measure",
  searchPlaceholder: "Search a control, a measure…",
  filter: "Filter by state",
  all: "All",
  states: { implemented: "Implemented", "in-progress": "In progress", "not-started": "Not started", "no-measure": "No measure" },
  measureStates: { implemented: "Implemented", "in-progress": "In progress", "not-started": "Not started", "not-applicable": "Not applicable" },
  measuresDone: (d, t) => `${d} of ${t} measure${t > 1 ? "s" : ""} implemented`,
  overall: "Measures implemented",
  noMeasure: "No measure covers this control yet.",
  empty: "No control matches.",
  evidence: (n) => `${n} piece${n > 1 ? "s" : ""} of evidence`,
  changeState: (m) => `State of “${m}”`,
  changed: (m, s) => `“${m}”: ${s}`,
  showing: (n, t) => `${n} of ${t} controls`,
};

const MEASURE_ORDER: MeasureState[] = ["not-started", "in-progress", "implemented", "not-applicable"];

const measureColor = (s: MeasureState) => (s === "implemented" ? "var(--primary)" : s === "in-progress" ? "var(--brand-2)" : "var(--muted-foreground)");

function MeasureMark({ state }: { state: MeasureState }) {
  if (state === "implemented") return <Rosette size={14} />;
  if (state === "not-applicable") return <Icon.ban className="size-3.5 text-muted-foreground" />;
  return <ProgressRing ratio={state === "in-progress" ? 0.5 : 0} size={14} />;
}

export type ControlListProps = {
  /** The framework, controlled; or `defaultFramework` to let the list keep it. */
  framework?: Framework;
  defaultFramework?: Framework;
  /** Called with the new framework when a measure's state changes. */
  onFrameworkChange?: (framework: Framework) => void;
  /** Shows states without letting them change. */
  readOnly?: boolean;
  /** The controls open at first. */
  defaultOpen?: string[];
  locale?: "fr" | "en";
  labels?: Partial<ControlListLabels>;
  className?: string;
};

/** The controls of a framework, by section, each unfolding to its measures. */
export function ControlList({ framework: frameworkProp, defaultFramework, onFrameworkChange, readOnly = false, defaultOpen = [], locale = "fr", labels, className }: ControlListProps) {
  const t = { ...(locale === "en" ? EN : FR), ...labels };
  const [framework, setFramework] = useControllableState<Framework>(frameworkProp, () => defaultFramework ?? { id: "", name: "", controls: [] }, onFrameworkChange);
  const [query, setQuery] = React.useState("");
  const [state, setState] = React.useState<ControlState | "all">("all");
  const [open, setOpen] = React.useState<Set<string>>(() => new Set(defaultOpen));
  const [message, setMessage] = React.useState("");
  const editable = !readOnly;

  const summary = frameworkSummary(framework);
  const visible = filterControls(framework.controls, { query, state });
  const groups = groupBySection(visible);
  const id = React.useId();

  const setMeasure = (controlId: string, measureId: string, next: MeasureState) => {
    const control = framework.controls.find((c) => c.id === controlId);
    const measure = control?.measures.find((m) => m.id === measureId);
    if (!measure) return;
    setFramework({
      ...framework,
      controls: framework.controls.map((c) => (c.id !== controlId ? c : { ...c, measures: c.measures.map((m) => (m.id === measureId ? { ...m, state: next } : m)) })),
    });
    setMessage(t.changed(measure.name, t.measureStates[next]));
  };

  const toggle = (cid: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(cid)) next.delete(cid);
      else next.add(cid);
      return next;
    });

  const filters: { value: ControlState | "all"; label: string; count: number }[] = [
    { value: "all", label: t.all, count: summary.controls },
    { value: "implemented", label: t.states.implemented, count: summary.implemented },
    { value: "in-progress", label: t.states["in-progress"], count: summary["in-progress"] },
    { value: "not-started", label: t.states["not-started"], count: summary["not-started"] },
    ...(summary["no-measure"] ? [{ value: "no-measure" as const, label: t.states["no-measure"], count: summary["no-measure"] }] : []),
  ];

  return (
    <div data-slot="control-list" className={cn("@container grid grid-cols-[minmax(0,1fr)] gap-4 text-foreground", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl bg-surface-1 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">
            {framework.name}
            {framework.version && <span className="ml-1.5 font-normal text-muted-foreground">{framework.version}</span>}
          </h2>
          <p className="font-mono text-[12px] text-muted-foreground tabular-nums">
            {summary.implementedMeasures} / {summary.measures} · {Math.round(summary.ratio * 100)} %
          </p>
        </div>
        <Meter ratio={summary.ratio} label={t.overall} />
        <div className="flex flex-col gap-2 @3xl:flex-row @3xl:items-center">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">{t.search}</span>
            <Icon.search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchPlaceholder} className={cn(FIELD, "pl-8")} />
          </label>
          <Segmented value={state} options={filters} onValueChange={setState} label={t.filter} />
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {t.showing(visible.length, framework.controls.length)}
      </p>

      {groups.length === 0 ? (
        <p className="rounded-xl bg-surface-1 px-4 py-8 text-center text-[13px] text-muted-foreground">{t.empty}</p>
      ) : (
        groups.map((g, gi) => (
          <section key={g.section || gi} aria-labelledby={g.section ? `${id}-s${gi}` : undefined} className="grid gap-1.5">
            {g.section && (
              <h3 id={`${id}-s${gi}`} className={cn(LABEL, "flex items-center justify-between px-1")}>
                {g.section}
                <span className="font-mono font-normal">{g.items.length}</span>
              </h3>
            )}
            <ul className="grid gap-1">
              {g.items.map((c) => (
                <ControlRow key={c.id} control={c} open={open.has(c.id)} onToggle={() => toggle(c.id)} editable={editable} onMeasure={(mid, s) => setMeasure(c.id, mid, s)} t={t} panelId={`${id}-${c.id}`} />
              ))}
            </ul>
          </section>
        ))
      )}
      <LiveRegion message={message} />
    </div>
  );
}

function ControlRow({ control, open, onToggle, editable, onMeasure, t, panelId }: { control: Control; open: boolean; onToggle: () => void; editable: boolean; onMeasure: (measureId: string, state: MeasureState) => void; t: ControlListLabels; panelId: string }) {
  const p = controlProgress(control);
  return (
    <li className={cn("rounded-xl bg-surface-1 transition-colors duration-150 motion-reduce:transition-none", open && "bg-surface-2/70")}>
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle} className={cn(FOCUS, "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-left")}>
        <ProgressRing ratio={p.ratio} size={18} />
        <span className="w-10 shrink-0 font-mono text-[12px] @md:w-14 text-muted-foreground tabular-nums">{control.ref}</span>
        <span className="min-w-0 flex-1 text-[13.5px] leading-snug font-medium">{control.title}</span>
        <span className="hidden shrink-0 font-mono text-[12px] text-muted-foreground tabular-nums @md:inline">{p.total ? `${p.done}/${p.total}` : "—"}</span>
        <span className="sr-only">{p.total ? t.measuresDone(p.done, p.total) : t.states["no-measure"]}</span>
        <Icon.chevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      <div id={panelId} hidden={!open} className="px-3.5 pb-3.5 @md:pl-[calc(0.875rem+18px+0.75rem)]">
        {control.description && <p className="max-w-[68ch] text-[13px] leading-relaxed text-muted-foreground">{control.description}</p>}
        {control.measures.length === 0 ? (
          <p className="mt-2 text-[13px] text-muted-foreground">{t.noMeasure}</p>
        ) : (
          <ul className="mt-3 grid gap-1">
            {control.measures.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg bg-surface-1 px-3 py-2">
                <MeasureMark state={m.state} />
                <span className={cn("min-w-[min(100%,12rem)] flex-1 text-[13px]", m.state === "not-applicable" && "text-muted-foreground line-through decoration-muted-foreground/50")}>{m.name}</span>
                {m.owner && <span className="text-[12px] text-muted-foreground">{m.owner}</span>}
                {m.evidence !== undefined && (
                  <span className={PILL}>
                    <Icon.file className="size-3" />
                    {t.evidence(m.evidence)}
                  </span>
                )}
                <MeasureState state={m.state} editable={editable} name={m.name} onChange={(s) => onMeasure(m.id, s)} t={t} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

function MeasureState({ state, editable, name, onChange, t }: { state: MeasureState; editable: boolean; name: string; onChange: (s: MeasureState) => void; t: ControlListLabels }) {
  const pill = cn("inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium whitespace-nowrap");
  if (!editable)
    return (
      <span className={pill} style={tone(measureColor(state))}>
        {t.measureStates[state]}
      </span>
    );
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={`${t.changeState(name)} : ${t.measureStates[state]}`} className={cn(FOCUS, pill, "cursor-pointer")} style={tone(measureColor(state))}>
        {t.measureStates[state]}
        <Icon.chevronDown className="size-3" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className="min-w-44 origin-(--transform-origin) rounded-xl bg-popover p-1.5 text-popover-foreground shadow-[0_16px_40px_-16px_rgb(0_0_0/0.5)] ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none">
            <Menu.RadioGroup value={state} onValueChange={(v) => onChange(v as MeasureState)}>
              {MEASURE_ORDER.map((s) => (
                <Menu.RadioItem key={s} value={s} closeOnClick className="flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] outline-none select-none data-highlighted:bg-surface-2">
                  <MeasureMark state={s} />
                  <span className="flex-1">{t.measureStates[s]}</span>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

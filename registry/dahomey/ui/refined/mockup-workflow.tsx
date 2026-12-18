"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { wrapIndex, workflowAt } from "@/components/dahomey/refined/refined-core";
import { MockupFrame } from "@/components/dahomey/refined/mockup-frame";
import { Rosette, useOnScreen, useReducedMotionPref, useStepper } from "@/components/dahomey/refined/refined-ui";

export type WorkflowNode = { kind: string; title: string; detail: string; /** The log line written when the node has run. */ log: string };

/**
 * A product mockup of an automation that runs by itself: a column of nodes (trigger, conditions,
 * actions) joined by a rule along which a pulse travels; each node lights while it works and
 * earns the rosette when done, writing a line in the run log beside it. At the end the run is
 * stamped and the next one starts. Paused off screen and in a hidden tab; under
 * prefers-reduced-motion it shows a finished run, still.
 */
export function MockupWorkflow({
  name,
  nodes,
  interval = 1300,
  path = ["app", "automatisations"],
  label = "Maquette animée : une automatisation dont les étapes s'exécutent l'une après l'autre, avec leur journal.",
  status = "Démo",
  runLabel = (n: number, seconds: string) => `Exécution n° ${n} · ${seconds} s`,
  logTitle = "Journal",
  className,
}: {
  name: string;
  nodes: WorkflowNode[];
  interval?: number;
  path?: string[];
  label?: string;
  status?: string;
  /** The stamp at the end of a run. */
  runLabel?: (run: number, seconds: string) => string;
  logTitle?: string;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref, 0.25);
  const reduced = useReducedMotionPref();
  const [step] = useStepper(interval, onScreen && !reduced);
  const cycle = nodes.length + 1;
  const at = workflowAt(nodes.length, reduced ? nodes.length : step);
  const run = 128 + Math.floor((reduced ? 0 : step) / cycle);
  const seconds = (nodes.length * 0.4 + (run % 3) * 0.1).toFixed(1).replace(".", ",");
  // Centre of each node's dot, measured once laid out (the scene has a fixed design size).
  const list = React.useRef<HTMLOListElement>(null);
  const [centres, setCentres] = React.useState<number[]>([]);
  React.useLayoutEffect(() => {
    const items = Array.from(list.current?.children ?? []) as HTMLElement[];
    setCentres(items.map((li) => li.offsetTop + li.offsetHeight / 2));
  }, [nodes.length]);
  const first = centres[0] ?? 0;
  const reach = (at.active < 0 ? centres[centres.length - 1] : centres[at.active]) ?? first;

  return (
    <div ref={ref} className={className}>
      <MockupFrame path={path} label={label} status={status} designWidth={640} designHeight={400}>
        <div className="grid h-full grid-cols-[minmax(0,1fr)_220px]">
          <div className="relative px-6 py-5">
            <p className="text-[15px] font-semibold tracking-[-0.01em]">{name}</p>
            <div className="relative mt-4">
              {/* The rule that joins the nodes, and its pulse. */}
              <span className="absolute left-[15px] w-px bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]" style={{ top: first, height: Math.max(0, (centres[centres.length - 1] ?? 0) - first) }} />
              <motion.span
                className="absolute left-[15px] w-px bg-primary"
                style={{ top: first }}
                initial={false}
                animate={{ height: Math.max(0, reach - first) }}
                transition={{ duration: reduced ? 0 : 0.6, ease: [0.65, 0, 0.35, 1] }}
              />
              <ol ref={list} className="relative grid gap-2.5">
                {nodes.map((n, i) => {
                  const working = i === at.active;
                  const done = i < at.done;
                  return (
                    <li key={n.title} className="flex items-center gap-3">
                      <span
                        className={cn(
                          "relative grid size-[31px] shrink-0 place-items-center rounded-full font-mono text-[10px] transition-colors duration-300",
                          working ? "bg-primary text-primary-foreground" : done ? "bg-[var(--surface-1,var(--card))]" : "bg-[var(--surface-2,var(--accent))] text-muted-foreground",
                          !working && "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]",
                        )}
                      >
                        {done ? <Rosette size={16} /> : String(i + 1).padStart(2, "0")}
                        {working && !reduced ? <span className="absolute inset-[-4px] rounded-full shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,transparent)] motion-safe:animate-pulse" /> : null}
                      </span>
                      <div
                        className={cn(
                          "min-w-0 flex-1 rounded-lg px-3 py-2 transition-colors duration-300",
                          working ? "bg-[color-mix(in_oklab,var(--primary)_10%,var(--surface-1,var(--card)))] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_40%,transparent)]" : "bg-[color-mix(in_srgb,var(--foreground)_3.5%,transparent)]",
                        )}
                      >
                        <p className="font-mono text-[9.5px] tracking-[0.1em] text-muted-foreground uppercase">{n.kind}</p>
                        <p className="mt-0.5 truncate text-[12.5px] font-medium">{n.title}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{n.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
          <div className="flex flex-col border-l border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] bg-[color-mix(in_srgb,var(--foreground)_2.5%,transparent)] px-4 py-5">
            <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{logTitle}</p>
            <ol className="mt-3 grid content-start gap-2 font-mono text-[10.5px] leading-snug">
              <AnimatePresence initial={false}>
                {nodes.slice(0, at.done).map((n, i) => (
                  <motion.li
                    key={`${run}-${i}`}
                    initial={reduced ? false : { opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex gap-2"
                  >
                    <span className="text-[var(--faint,var(--muted-foreground))] tabular-nums">{`00:0${wrapIndex(i, 10)}`}</span>
                    <span className="text-foreground/85">{n.log}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
            <AnimatePresence>
              {at.active < 0 ? (
                <motion.p
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-auto flex items-center gap-1.5 rounded-md bg-[color-mix(in_oklab,var(--primary)_12%,transparent)] px-2.5 py-2 text-[11px] font-medium"
                >
                  <Rosette size={13} />
                  {runLabel(run, seconds)}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </MockupFrame>
    </div>
  );
}

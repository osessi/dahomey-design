/*
 * « Modifications non enregistrées »: on a long form the Save button at the top soon leaves
 * the screen. This bar floats at the bottom only while something is left to save, slides
 * up when the form becomes dirty and away once it is saved or discarded. ⌘/Ctrl + S saves
 * from anywhere; leaving the page with changes asks first (`warnOnLeave`). Changing
 * `attention` (a counter) gives the bar a short nudge, for a navigation it blocked.
 * `UnsavedChangesSpacer` keeps room under the form so the bar never hides its last field.
 */
"use client";

import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { GHOST, Icon, PRIMARY, useIsApple } from "@/components/dahomey/app/app-ui";

export type UnsavedChangesLabels = { message: string; save: string; saving: string; discard: string };
const LABELS: UnsavedChangesLabels = { message: "Modifications non enregistrées", save: "Enregistrer", saving: "Enregistrement…", discard: "Annuler" };

export type UnsavedChangesBarProps = {
  /** Something is left to save: the bar shows. */
  dirty: boolean;
  onSave: () => void | Promise<unknown>;
  onDiscard?: () => void;
  /** A save is running; when `onSave` returns a promise, the bar tracks it on its own. */
  saving?: boolean;
  /** How many fields changed, said in the message. */
  count?: number;
  /** Change it to nudge the bar (a blocked navigation). */
  attention?: number;
  /** ⌘/Ctrl + S saves. */
  shortcut?: boolean;
  /** The browser asks before leaving the page with unsaved changes. */
  warnOnLeave?: boolean;
  /** `fixed` to the viewport (default), or `sticky` at the bottom of its scrolling container. */
  position?: "fixed" | "sticky";
  labels?: Partial<UnsavedChangesLabels>;
  className?: string;
};

export function UnsavedChangesBar({
  dirty,
  onSave,
  onDiscard,
  saving: savingProp,
  count,
  attention = 0,
  shortcut = true,
  warnOnLeave = true,
  position = "fixed",
  labels: labelsProp,
  className,
}: UnsavedChangesBarProps) {
  const labels = { ...LABELS, ...labelsProp };
  const reduced = useReducedMotion() === true;
  const nudge = useAnimationControls();
  const apple = useIsApple();
  const [running, setRunning] = React.useState(false);
  const saving = savingProp ?? running;

  const save = React.useCallback(async () => {
    if (saving) return;
    const result = onSave();
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setRunning(true);
      try {
        await result;
      } finally {
        setRunning(false);
      }
    }
  }, [onSave, saving]);

  React.useEffect(() => {
    if (!shortcut || !dirty) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, dirty, save]);

  React.useEffect(() => {
    if (!warnOnLeave || !dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [warnOnLeave, dirty]);

  React.useEffect(() => {
    if (!attention || reduced) return;
    void nudge.start({ x: [0, -8, 7, -5, 3, 0], transition: { duration: 0.42 } });
  }, [attention, reduced, nudge]);

  const message = count && count > 0 ? `${labels.message} (${count})` : labels.message;

  return (
    <div className={cn("pointer-events-none z-40 px-4 pb-4", position === "fixed" ? "fixed inset-x-0 bottom-0" : "sticky bottom-0", className)}>
      <AnimatePresence>
        {dirty && (
          <motion.div
            key="bar"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 16, transition: { duration: 0.16 } }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="pointer-events-auto mx-auto w-full max-w-[560px]"
          >
            <motion.div
              animate={nudge}
              role="region"
              aria-label={labels.message}
              className="flex items-center gap-3 rounded-xl bg-surface-2 py-2 pr-2 pl-4 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55)]"
            >
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary" />
              <p role="status" className="min-w-0 flex-1 truncate text-[13px] font-medium">
                {message}
              </p>
              {onDiscard && (
                <button type="button" onClick={onDiscard} disabled={saving} className={GHOST}>
                  {labels.discard}
                </button>
              )}
              <button type="button" onClick={() => void save()} disabled={saving} aria-keyshortcuts={shortcut ? "Meta+S Control+S" : undefined} className={PRIMARY}>
                {saving ? <Icon.refresh className="size-3.5 animate-spin motion-reduce:animate-none" /> : <Icon.save className="size-3.5" />}
                {saving ? labels.saving : labels.save}
                {shortcut && !saving && (
                  <kbd aria-hidden="true" className="ml-0.5 hidden rounded-[4px] bg-black/15 px-1 font-mono text-[10.5px] font-medium sm:inline">
                    {apple ? "⌘ S" : "Ctrl S"}
                  </kbd>
                )}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Room left under a form while the bar shows, so it never covers the last field. */
export function UnsavedChangesSpacer({ dirty, height = 88 }: { dirty: boolean; height?: number }) {
  return dirty ? <div aria-hidden="true" style={{ height }} /> : null;
}

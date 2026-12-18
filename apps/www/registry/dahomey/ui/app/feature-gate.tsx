/*
 * A part of the product that depends on the plan. Fail-closed: until access is confirmed the
 * content is never rendered (a neutral placeholder holds its place); refused, it shows as an
 * inert, faded preview under a lock with what the plan adds and one action (« Passer au plan
 * Pro », or « Activer » when the plan has it but it is switched off); a failed check is a
 * recoverable state with « Réessayer », never a false lock and never the content.
 * The real security stays on the server: this is the screen's side of it.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Icon, Modal, PRIMARY, Rosette, SECONDARY } from "@/components/dahomey/app/app-ui";

export type GatePlan = { name: string; price?: string; benefits?: string[]; href?: string };

export type FeatureGateLabels = {
  upgrade: (plan: string) => string;
  activate: string;
  checking: string;
  error: string;
  retry: string;
  plans: string;
  close: string;
  included: (plan: string) => string;
};

const LABELS: FeatureGateLabels = {
  upgrade: (p) => `Passer au plan ${p}`,
  activate: "Activer dans les réglages",
  checking: "Vérification de l'accès…",
  error: "Impossible de vérifier ton accès pour le moment.",
  retry: "Réessayer",
  plans: "Voir le plan",
  close: "Plus tard",
  included: (p) => `Inclus dans le plan ${p}`,
};

type GateState = "loading" | "allowed" | "denied" | "error";

export type FeatureGateProps = {
  /** Known access. Leave it out and give `check` to ask the server. */
  allowed?: boolean;
  /** Asks whether the feature is open; a rejection is the recoverable error state. */
  check?: () => Promise<boolean>;
  /** On the lock. */
  title: string;
  message: string;
  /** `upgrade`: the plan lacks it. `activate`: the plan has it, switched off. */
  mode?: "upgrade" | "activate";
  plan?: GatePlan;
  onUpgrade?: () => void;
  onActivate?: () => void;
  /** Show the content faded behind the lock. Off: a plain card. */
  preview?: boolean;
  /** The preview's height while it loads or is locked. */
  minHeight?: number;
  labels?: Partial<FeatureGateLabels>;
  className?: string;
  children: React.ReactNode;
};

export function FeatureGate({ allowed, check, title, message, mode = "upgrade", plan, onUpgrade, onActivate, preview = true, minHeight = 320, labels: labelsProp, className, children }: FeatureGateProps) {
  const labels = { ...LABELS, ...labelsProp };
  const [checked, setChecked] = React.useState<GateState>("loading");
  const [attempt, setAttempt] = React.useState(0);
  const [planOpen, setPlanOpen] = React.useState(false);
  const titleId = React.useId();
  const state: GateState = allowed === undefined ? (check ? checked : "denied") : allowed ? "allowed" : "denied";

  React.useEffect(() => {
    if (allowed !== undefined || !check) return;
    let alive = true;
    check().then(
      (ok) => alive && setChecked(ok ? "allowed" : "denied"),
      () => alive && setChecked("error"),
    );
    return () => {
      alive = false;
    };
  }, [allowed, check, attempt]);

  if (state === "allowed") return <>{children}</>;

  if (state === "loading")
    return (
      <div role="status" aria-label={labels.checking} className={cn("grid place-items-center rounded-xl bg-surface-1", className)} style={{ minHeight }}>
        <span className="h-1 w-24 overflow-hidden rounded-full bg-surface-3">
          <span className="block h-full w-1/3 animate-[dh-gate_1.1s_ease-in-out_infinite] rounded-full bg-muted-foreground/50 motion-reduce:animate-none" />
        </span>
        <style>{`@keyframes dh-gate{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
      </div>
    );

  if (state === "error")
    return (
      <div role="alert" className={cn("grid place-items-center gap-3 rounded-xl bg-surface-1 p-6 text-center", className)} style={{ minHeight }}>
        <p className="max-w-[36ch] text-[13.5px] text-muted-foreground">{labels.error}</p>
        <button
          type="button"
          className={SECONDARY}
          onClick={() => {
            setChecked("loading");
            setAttempt((a) => a + 1);
          }}
        >
          <Icon.refresh className="size-3.5" />
          {labels.retry}
        </button>
      </div>
    );

  const cta =
    mode === "activate" ? (
      <button type="button" onClick={onActivate} className={PRIMARY}>
        {labels.activate}
      </button>
    ) : (
      <button type="button" onClick={() => (plan?.benefits?.length ? setPlanOpen(true) : onUpgrade?.())} className={PRIMARY}>
        <Icon.bolt className="size-3.5" />
        {plan ? labels.upgrade(plan.name) : labels.plans}
      </button>
    );

  return (
    <div data-slot="feature-gate" className={cn("relative overflow-hidden rounded-xl", !preview && "bg-surface-1", className)} style={{ minHeight }}>
      {preview && (
        <div inert aria-hidden="true" className="pointer-events-none max-h-full select-none [filter:blur(3px)_saturate(0.6)] opacity-45">
          {children}
        </div>
      )}
      <div className={cn("grid place-items-center p-5", preview ? "absolute inset-0 bg-background/40" : "")} style={{ minHeight }}>
        <section aria-labelledby={titleId} className="grid w-full max-w-[360px] justify-items-center gap-3 rounded-xl bg-surface-1 p-6 text-center shadow-[0_20px_48px_-24px_rgb(0_0_0/0.6)]">
          <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-surface-3 text-foreground">
            <Icon.lock className="size-[18px]" />
          </span>
          <div className="grid gap-1">
            <h3 id={titleId} className="text-[15px] font-semibold tracking-[-0.01em]">
              {title}
            </h3>
            <p className="text-[13px] leading-relaxed text-pretty text-muted-foreground">{message}</p>
          </div>
          {plan && mode === "upgrade" && <p className="font-mono text-[11px] tracking-[0.04em] text-[var(--faint,var(--muted-foreground))] uppercase">{labels.included(plan.name)}</p>}
          <div className="mt-1">{cta}</div>
        </section>
      </div>
      {plan && (
        <Modal
          open={planOpen}
          onOpenChange={setPlanOpen}
          title={`${plan.name}${plan.price ? ` · ${plan.price}` : ""}`}
          description={message}
          size="sm"
          footer={
            <>
              <button type="button" className={SECONDARY} onClick={() => setPlanOpen(false)}>
                {labels.close}
              </button>
              {plan.href ? (
                <a href={plan.href} className={PRIMARY} onClick={onUpgrade}>
                  {labels.upgrade(plan.name)}
                </a>
              ) : (
                <button
                  type="button"
                  className={PRIMARY}
                  onClick={() => {
                    setPlanOpen(false);
                    onUpgrade?.();
                  }}
                >
                  {labels.upgrade(plan.name)}
                </button>
              )}
            </>
          }
        >
          <ul className="grid gap-2.5">
            {plan.benefits?.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-[13.5px] leading-snug">
                <Rosette size={16} className="mt-px" />
                {b}
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </div>
  );
}

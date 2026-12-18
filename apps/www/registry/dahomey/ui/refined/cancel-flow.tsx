"use client";

import { Dialog } from "@base-ui/react/dialog";
import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Mark, Rosette } from "@/components/dahomey/refined/refined-ui";

export type CancelReason = {
  id: string;
  label: string;
  /** What to offer before letting go, for this reason. No offer: straight to confirmation. */
  offer?: { title: string; text: string; accept: string };
};

const TEXT = {
  fr: {
    trigger: "Résilier l'abonnement",
    step: (n: number) => `Étape ${n} sur 2`,
    why: "Pourquoi veux-tu partir ?",
    whyHelp: "Ta réponse nous aide à améliorer l'outil. Elle ne change rien à ta résiliation.",
    comment: "Un mot de plus (facultatif)",
    next: "Continuer",
    back: "Retour",
    keep: "Garder mon abonnement",
    confirmTitle: "Confirmer la résiliation",
    confirmText: (plan: string, date: string) => `Ta formule ${plan} reste active jusqu'au ${date}. Ensuite, ton espace passe en lecture seule ; tes données restent exportables 90 jours.`,
    confirm: "Résilier",
    doneTitle: "C'est noté",
    doneText: (date: string) => `Résiliation enregistrée. Tu gardes tout jusqu'au ${date} et tu peux revenir en un clic d'ici là.`,
    acceptedTitle: "Offre appliquée",
    acceptedText: "Rien n'est résilié. L'offre apparaît sur ta prochaine facture.",
    close: "Fermer",
    or: "ou",
  },
  en: {
    trigger: "Cancel subscription",
    step: (n: number) => `Step ${n} of 2`,
    why: "Why do you want to leave?",
    whyHelp: "Your answer helps us improve. It changes nothing about your cancellation.",
    comment: "Anything else (optional)",
    next: "Continue",
    back: "Back",
    keep: "Keep my subscription",
    confirmTitle: "Confirm cancellation",
    confirmText: (plan: string, date: string) => `Your ${plan} plan stays active until ${date}. Then your workspace becomes read-only; your data can be exported for 90 days.`,
    confirm: "Cancel subscription",
    doneTitle: "Done",
    doneText: (date: string) => `Cancellation recorded. You keep everything until ${date} and can come back in one click until then.`,
    acceptedTitle: "Offer applied",
    acceptedText: "Nothing is cancelled. The offer shows on your next invoice.",
    close: "Close",
    or: "or",
  },
};

type Phase = "reason" | "confirm" | "done" | "accepted";

/**
 * Cancelling a subscription in two honest steps, in a modal dialog: first why (one radio per
 * reason, an optional comment), then either an offer that fits the reason (a pause, a discount,
 * a call) or straight to the confirmation, which says what happens and when. Cancelling is
 * always one click away on the second step: the offer never hides the way out.
 */
export function CancelFlow({
  reasons,
  planName,
  activeUntil,
  onCancel,
  onAcceptOffer,
  triggerLabel,
  locale = "fr",
  className,
}: {
  reasons: CancelReason[];
  planName: string;
  /** When the paid period ends. */
  activeUntil: Date | string;
  onCancel?: (reason: string, comment: string) => void;
  onAcceptOffer?: (reason: string) => void;
  triggerLabel?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const [open, setOpen] = React.useState(false);
  const [phase, setPhase] = React.useState<Phase>("reason");
  const [reason, setReason] = React.useState<string | null>(null);
  const [comment, setComment] = React.useState("");
  const date = new Date(activeUntil).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const chosen = reasons.find((r) => r.id === reason);
  const radios = React.useRef<(HTMLButtonElement | null)[]>([]);
  const id = React.useId();
  const popup = React.useRef<HTMLDivElement>(null);
  // A new step replaces the focused button: send the focus to the step's first action.
  React.useEffect(() => {
    if (phase === "reason") return;
    const frame = requestAnimationFrame(() => popup.current?.querySelector<HTMLElement>("[data-step-focus]")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const reset = (o: boolean) => {
    setOpen(o);
    if (!o)
      window.setTimeout(() => {
        setPhase("reason");
        setReason(null);
        setComment("");
      }, 200);
  };

  const onRadioKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + reasons.length) % reasons.length;
    setReason(reasons[next].id);
    radios.current[next]?.focus();
  };

  const ghost = cn(
    "h-9 rounded-lg px-3.5 text-[13px] font-medium text-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] hover:bg-[var(--surface-2,var(--muted))]",
    FOCUS,
  );
  const solid = cn("h-9 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40", FOCUS);

  return (
    <Dialog.Root open={open} onOpenChange={reset}>
      <Dialog.Trigger
        className={cn(
          "h-9 rounded-lg px-3.5 text-[13px] font-medium text-destructive shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--destructive)_40%,transparent)] hover:bg-[color-mix(in_srgb,var(--destructive)_8%,transparent)]",
          FOCUS,
          className,
        )}
      >
        {triggerLabel ?? t.trigger}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/45 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
        <Dialog.Popup
          ref={popup}
          className="fixed top-1/2 left-1/2 z-50 w-[min(480px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-[var(--surface-1,var(--card))] p-5 text-foreground shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)] transition-[opacity,transform] duration-150 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none sm:p-6"
        >
          {phase === "reason" ? (
            <>
              <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{t.step(1)}</p>
              <Dialog.Title className="mt-1.5 text-[18px] font-semibold tracking-[-0.02em]">{t.why}</Dialog.Title>
              <Dialog.Description className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{t.whyHelp}</Dialog.Description>
              <div role="radiogroup" aria-label={t.why} className="mt-4 grid gap-1.5">
                {reasons.map((r, i) => {
                  const checked = reason === r.id;
                  return (
                    <button
                      key={r.id}
                      ref={(el) => {
                        radios.current[i] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={checked}
                      tabIndex={checked || (!reason && i === 0) ? 0 : -1}
                      onClick={() => setReason(r.id)}
                      onKeyDown={(e) => onRadioKey(e, i)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13.5px] transition-colors motion-reduce:transition-none",
                        checked
                          ? "bg-[var(--surface-2,var(--muted))] shadow-[inset_0_0_0_1.5px_var(--primary)]"
                          : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:bg-[var(--surface-2,var(--muted))]",
                        FOCUS,
                      )}
                    >
                      <span className={cn("grid size-4 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_currentColor]", checked ? "text-primary" : "text-muted-foreground")}>
                        {checked ? <span className="size-2 rounded-full bg-primary" /> : null}
                      </span>
                      {r.label}
                    </button>
                  );
                })}
              </div>
              <label htmlFor={`${id}-c`} className="mt-4 block text-[12.5px] font-medium">
                {t.comment}
              </label>
              <textarea
                id={`${id}-c`}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                className="mt-1.5 w-full resize-none rounded-lg bg-transparent px-3 py-2 text-[13.5px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring)]"
              />
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <Dialog.Close className={ghost}>{t.keep}</Dialog.Close>
                <button type="button" disabled={!reason} onClick={() => setPhase("confirm")} className={solid}>
                  {t.next}
                </button>
              </div>
            </>
          ) : phase === "confirm" ? (
            <>
              <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{t.step(2)}</p>
              {chosen?.offer ? (
                <div className="mt-3 rounded-lg p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]">
                  <p className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                    <Mark size={7} />
                    {chosen.offer.title}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{chosen.offer.text}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptOffer?.(chosen.id);
                      setPhase("accepted");
                    }}
                    className={cn(solid, "mt-3")}
                  >
                    {chosen.offer.accept}
                  </button>
                </div>
              ) : null}
              <Dialog.Title className={cn("text-[18px] font-semibold tracking-[-0.02em]", chosen?.offer ? "mt-5" : "mt-1.5")}>
                {chosen?.offer ? <span className="mr-2 font-mono text-[11px] font-normal tracking-[0.1em] text-muted-foreground uppercase">{t.or}</span> : null}
                {t.confirmTitle}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{t.confirmText(planName, date)}</Dialog.Description>
              <div className="mt-5 flex flex-wrap justify-between gap-2">
                <button type="button" data-step-focus onClick={() => setPhase("reason")} className={ghost}>
                  {t.back}
                </button>
                <span className="flex flex-wrap gap-2">
                  <Dialog.Close className={ghost}>{t.keep}</Dialog.Close>
                  <button
                    type="button"
                    onClick={() => {
                      onCancel?.(chosen?.id ?? "", comment);
                      setPhase("done");
                    }}
                    className={cn("h-9 rounded-lg bg-destructive px-3.5 text-[13px] font-medium text-white hover:opacity-90", FOCUS)}
                  >
                    {t.confirm}
                  </button>
                </span>
              </div>
            </>
          ) : (
            <>
              <Rosette size={28} />
              <Dialog.Title className="mt-3 text-[18px] font-semibold tracking-[-0.02em]">{phase === "done" ? t.doneTitle : t.acceptedTitle}</Dialog.Title>
              <Dialog.Description className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{phase === "done" ? t.doneText(date) : t.acceptedText}</Dialog.Description>
              <div className="mt-5 flex justify-end">
                <Dialog.Close data-step-focus className={solid}>
                  {t.close}
                </Dialog.Close>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

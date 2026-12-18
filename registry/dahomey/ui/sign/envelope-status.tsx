"use client";

/*
 * Where an envelope stands: its state, the four milestones (sent, viewed, signed,
 * completed) filling in as they happen, each recipient with their own state, and
 * the full history underneath. Reads an Envelope from envelope-machine.
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { ENVELOPE_LABELS, envelopeProgress, hasActed, RECIPIENT_STATE_LABELS, type Envelope, type EnvelopeRecipient, type HistoryEntry } from "./envelope-machine";
import { formatSignDateTime, initialsOf, inkOn, recipientTone, ROLE_LABELS } from "./sign-core";
import { SignIcon, SignRosette, type SignIconName } from "./sign-icons";

export type EnvelopeStatusProps = {
  envelope: Envelope;
  /** Shows a « Relancer » button next to recipients who still have to act. */
  onRemind?: (recipientId: string) => void;
  /** Hide the detailed history. */
  compact?: boolean;
  locale?: string;
  className?: string;
};

const STATE_TONE: Record<Envelope["state"], string> = {
  draft: "var(--muted-foreground)",
  pending: "var(--brand-2, var(--primary))",
  completed: "var(--primary)",
  declined: "var(--destructive)",
  voided: "var(--muted-foreground)",
};

type Milestone = { key: "sent" | "viewed" | "signed" | "completed"; label: string; at?: string; detail?: string };

function milestones(env: Envelope, locale: string): Milestone[] {
  const first = (type: HistoryEntry["type"]) => env.history.find((h) => h.type === type)?.at;
  const { acted, total } = envelopeProgress(env);
  const signers = env.recipients.filter((r) => r.role === "signer" || r.role === "approver");
  const allSigned = signers.length > 0 && signers.every((r) => r.state === "signed");
  const lastSigned = signers.map((r) => r.signedAt).filter(Boolean).sort().at(-1);
  const viewedCount = env.recipients.filter((r) => r.viewedAt).length;
  return [
    { key: "sent", label: "Envoyé", at: first("sent"), detail: first("sent") ? formatSignDateTime(first("sent")!, locale) : "Pas encore envoyé" },
    { key: "viewed", label: "Consulté", at: first("viewed"), detail: viewedCount ? `${viewedCount} sur ${env.recipients.filter((r) => r.role !== "cc").length}` : "En attente" },
    { key: "signed", label: "Signé", at: allSigned ? lastSigned : undefined, detail: `${signers.filter((r) => r.state === "signed").length} sur ${signers.length}` },
    { key: "completed", label: "Terminé", at: env.completedAt, detail: env.completedAt ? formatSignDateTime(env.completedAt, locale) : `${acted} sur ${total} actions` },
  ];
}

export function EnvelopeStatus({ envelope: env, onRemind, compact = false, locale = "fr-FR", className }: EnvelopeStatusProps) {
  const reduce = useReducedMotion();
  const steps = milestones(env, locale);
  const reached = steps.filter((s) => s.at).length;
  const closed = env.state === "declined" || env.state === "voided";
  const { acted, total } = envelopeProgress(env);

  return (
    <section data-slot="envelope-status" data-state={env.state} aria-label={`Suivi : ${env.title}`} className={cn("grid gap-3 rounded-xl bg-surface-1 p-4 sm:p-5", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-[0.04em] text-muted-foreground">{env.id}</p>
          <p className="mt-0.5 truncate text-[16px] font-semibold tracking-[-0.01em]">{env.title}</p>
        </div>
        <span
          className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium"
          style={{ background: `color-mix(in srgb, ${STATE_TONE[env.state]} 15%, transparent)`, color: `color-mix(in srgb, ${STATE_TONE[env.state]} 70%, var(--foreground))` }}
          data-testid="envelope-state"
        >
          {env.state === "completed" ? <SignRosette size={14} animate={!reduce} /> : <span className="size-1.5 rounded-full" style={{ background: STATE_TONE[env.state] }} />}
          {ENVELOPE_LABELS[env.state]}
          {env.state === "pending" && <span className="font-mono text-[11px] tabular-nums opacity-80">{acted}/{total}</span>}
        </span>
      </header>

      {/* The four milestones */}
      <ol className="relative grid grid-cols-4 gap-1 pt-1" aria-label="Étapes">
        <div aria-hidden="true" className="absolute top-[13px] right-[12.5%] left-[12.5%] h-[2px] rounded-full bg-surface-3" />
        <motion.div
          aria-hidden="true"
          className="absolute top-[13px] left-[12.5%] h-[2px] origin-left rounded-full"
          style={{ width: "75%", background: closed ? "var(--muted-foreground)" : "var(--primary)" }}
          initial={false}
          animate={{ scaleX: Math.max(0, reached - 1) / 3 }}
          transition={{ duration: reduce ? 0 : 0.6, ease: [0.2, 0, 0, 1] }}
        />
        {steps.map((s) => {
          const done = Boolean(s.at);
          const icons: Record<Milestone["key"], SignIconName> = { sent: "send", viewed: "eye", signed: "pen", completed: "flag" };
          return (
            <li key={s.key} className="relative grid justify-items-center gap-1.5 text-center" data-done={done || undefined} data-testid={`milestone-${s.key}`}>
              <span className={cn("relative z-10 grid size-7 place-items-center rounded-full transition-colors duration-300", done ? "bg-primary text-primary-foreground" : "bg-surface-3 text-muted-foreground")}>
                {done && s.key === "completed" ? (
                  <SignRosette size={28} animate={!reduce} style={{ "--dh-sr-fill": "var(--primary)" } as React.CSSProperties} />
                ) : (
                  <SignIcon name={icons[s.key]} className="size-3.5" />
                )}
              </span>
              <span className={cn("text-[12px] font-medium", !done && "text-muted-foreground")}>{s.label}</span>
              <span className="text-[11px] leading-tight text-muted-foreground max-sm:hidden">{s.detail}</span>
              <span className="sr-only">{done ? `fait${s.at ? `, ${formatSignDateTime(s.at, locale)}` : ""}` : "à venir"}</span>
            </li>
          );
        })}
      </ol>

      {/* Recipients */}
      <ul className="grid gap-1" aria-label="Destinataires">
        {env.recipients.map((r, i) => (
          <RecipientRow key={r.id} r={r} index={i} sequential={env.sequential} locale={locale} onRemind={env.state === "pending" && onRemind && !hasActed(r) && r.state !== "waiting" ? () => onRemind(r.id) : undefined} />
        ))}
      </ul>

      {!compact && env.history.length > 0 && (
        <details className="group/h rounded-lg bg-surface-2 px-3 py-2" open>
          <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            Historique
            <span className="font-mono text-[11px] tabular-nums">{env.history.length}</span>
          </summary>
          <ol className="mt-2 grid gap-0" aria-label="Historique">
            <AnimatePresence initial={false}>
              {[...env.history].reverse().map((h, i) => (
                <motion.li
                  key={`${h.type}-${h.at}-${h.recipientId ?? ""}-${env.history.length - i}`}
                  initial={reduce ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-[16px_1fr_auto] items-baseline gap-2 py-1 text-[12.5px]"
                >
                  <span aria-hidden="true" className="size-1.5 translate-y-[-1px] rounded-full justify-self-center" style={{ background: h.type === "completed" ? "var(--primary)" : h.type === "declined" ? "var(--destructive)" : "var(--muted-foreground)" }} />
                  <span className="min-w-0">{describe(h, env)}</span>
                  <time dateTime={h.at} className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {formatSignDateTime(h.at, locale)}
                  </time>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </details>
      )}
    </section>
  );
}

function describe(h: HistoryEntry, env: Envelope): string {
  const who = env.recipients.find((r) => r.id === h.recipientId);
  const name = who?.name ?? "";
  switch (h.type) {
    case "sent":
      return who?.role === "cc" ? `Copie envoyée à ${name}` : `Envoyé à ${name}`;
    case "viewed":
      return `Consulté par ${name}`;
    case "signed":
      return who?.role === "approver" ? `Approuvé par ${name}` : `Signé par ${name}`;
    case "declined":
      return `Refusé par ${name}${h.reason ? ` : « ${h.reason} »` : ""}`;
    case "completed":
      return "Document terminé, copie envoyée à tous";
    case "voided":
      return `Envoi annulé${h.reason ? ` : « ${h.reason} »` : ""}`;
  }
}

function RecipientRow({ r, index, sequential, locale, onRemind }: { r: EnvelopeRecipient; index: number; sequential: boolean; locale: string; onRemind?: () => void }) {
  const done = hasActed(r) && r.state !== "waiting";
  const label = r.state === "signed" && r.role === "approver" ? "Approuvé" : r.role === "cc" && r.state === "sent" ? "Copie reçue" : RECIPIENT_STATE_LABELS[r.state];
  const at = r.signedAt ?? r.declinedAt ?? r.viewedAt ?? r.sentAt;
  return (
    <li className="flex items-center gap-3 rounded-lg px-1 py-1.5" data-recipient-state={r.state}>
      <span
        className={cn("relative grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold", r.state === "waiting" ? "bg-surface-3 text-muted-foreground" : "text-white")}
        style={r.state === "waiting" ? undefined : { background: recipientTone(index), ...inkOn(recipientTone(index)) }}
      >
        {initialsOf(r.name)}
        {done && r.role !== "cc" && (
          <span className="absolute -right-1 -bottom-1 grid place-items-center rounded-full bg-surface-1 p-px">
            <SignRosette size={14} />
          </span>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium">
          {sequential && r.role !== "cc" && <span className="mr-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">{r.order}.</span>}
          {r.name}
        </p>
        <p className="truncate text-[12px] text-muted-foreground">
          {ROLE_LABELS[r.role]} · {r.email}
        </p>
      </div>
      <div className="grid justify-items-end gap-0.5 text-right">
        <span className={cn("text-[12px] font-medium", r.state === "declined" && "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]", (r.state === "waiting" || r.state === "sent") && "text-muted-foreground")}>{label}</span>
        {at && r.state !== "waiting" && <time className="font-mono text-[10.5px] text-muted-foreground tabular-nums">{formatSignDateTime(at, locale)}</time>}
      </div>
      {onRemind && (
        <button type="button" onClick={onRemind} className="h-7 rounded-md bg-surface-2 px-2 text-[12px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          Relancer
        </button>
      )}
    </li>
  );
}

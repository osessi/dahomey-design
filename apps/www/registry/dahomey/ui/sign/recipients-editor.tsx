"use client";

/*
 * Who receives the document, in what role, and in which order. Rows reorder by
 * dragging their handle or with the arrow buttons; with the signing order on,
 * each person receives the document once the previous one has signed.
 */

import * as React from "react";
import { Reorder, useDragControls, useReducedMotion } from "motion/react";
import { Button } from "@/components/dahomey/button";
import { Switch } from "@/components/dahomey/switch";
import { cn } from "@/lib/utils";
import { initialsOf, inkOn, RECIPIENT_ROLES, recipientTone, ROLE_LABELS, uid, type Recipient, type RecipientRole } from "./sign-core";
import { SignIcon } from "./sign-icons";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ROLE_HINTS: Record<RecipientRole, string> = {
  signer: "Signe le document",
  approver: "Approuve avant la suite",
  viewer: "Doit l'ouvrir",
  cc: "Reçoit une copie à la fin",
};

export type RecipientsEditorProps = {
  recipients: Recipient[];
  onChange: (recipients: Recipient[]) => void;
  sequential: boolean;
  onSequentialChange: (sequential: boolean) => void;
  /** At most this many recipients. */
  max?: number;
  className?: string;
};

/** Problems with a list of recipients, by id: missing name, bad or repeated e-mail. */
export function validateRecipients(recipients: Recipient[]): Record<string, { name?: string; email?: string }> {
  const errors: Record<string, { name?: string; email?: string }> = {};
  const seen = new Map<string, number>();
  for (const r of recipients) seen.set(r.email.trim().toLowerCase(), (seen.get(r.email.trim().toLowerCase()) ?? 0) + 1);
  for (const r of recipients) {
    const e: { name?: string; email?: string } = {};
    if (!r.name.trim()) e.name = "Nom requis";
    const email = r.email.trim().toLowerCase();
    if (!EMAIL.test(email)) e.email = "Adresse e-mail invalide";
    else if ((seen.get(email) ?? 0) > 1) e.email = "Adresse déjà utilisée";
    if (e.name || e.email) errors[r.id] = e;
  }
  return errors;
}

export function RecipientsEditor({ recipients, onChange, sequential, onSequentialChange, max = 12, className }: RecipientsEditorProps) {
  const [touched, setTouched] = React.useState<Set<string>>(() => new Set());
  const [announce, setAnnounce] = React.useState("");
  const errors = validateRecipients(recipients);
  const switchId = React.useId();
  const byId = new Map(recipients.map((r) => [r.id, r]));

  const set = (id: string, patch: Partial<Recipient>) => onChange(recipients.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const move = (index: number, dir: -1 | 1) => {
    const to = index + dir;
    if (to < 0 || to >= recipients.length) return;
    const next = [...recipients];
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
    setAnnounce(`${next[to].name || "Destinataire"} passe en position ${to + 1}.`);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-recipient="${next[to].id}"] [data-move="${dir < 0 ? "up" : "down"}"]`)?.focus());
  };
  const add = () => {
    const r: Recipient = { id: uid("r"), name: "", email: "", role: "signer" };
    onChange([...recipients, r]);
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>(`[data-recipient="${r.id}"] input`)?.focus());
  };
  const remove = (id: string) => {
    const r = byId.get(id);
    onChange(recipients.filter((x) => x.id !== id));
    setAnnounce(`${r?.name || "Destinataire"} retiré.`);
  };

  return (
    <div data-slot="recipients-editor" className={cn("grid gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-1 px-4 py-3">
        <div className="min-w-0">
          <label htmlFor={switchId} className="text-[13px] font-medium">
            Ordre de signature
          </label>
          <p className="text-[12px] text-muted-foreground">{sequential ? "Chacun reçoit le document quand le précédent a signé." : "Tout le monde reçoit le document en même temps."}</p>
        </div>
        <Switch id={switchId} checked={sequential} onCheckedChange={(v) => onSequentialChange(Boolean(v))} />
      </div>

      <Reorder.Group
        axis="y"
        values={recipients.map((r) => r.id)}
        onReorder={(ids: string[]) => onChange(ids.map((id) => byId.get(id)!).filter(Boolean))}
        className="grid gap-1.5"
        aria-label="Destinataires"
        as="ol"
      >
        {recipients.map((r, i) => (
          <Row
            key={r.id}
            recipient={r}
            index={i}
            count={recipients.length}
            sequential={sequential}
            tone={recipientTone(i)}
            errors={touched.has(r.id) ? errors[r.id] : undefined}
            onBlur={() => setTouched((t) => (t.has(r.id) ? t : new Set(t).add(r.id)))}
            onChange={(patch) => set(r.id, patch)}
            onMove={(dir) => move(i, dir)}
            onRemove={() => remove(r.id)}
          />
        ))}
      </Reorder.Group>

      <div className="flex items-center justify-between gap-3">
        <Button variant="soft" size="sm" onClick={add} disabled={recipients.length >= max} data-testid="recipient-add">
          <SignIcon name="plus" />
          Ajouter un destinataire
        </Button>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {recipients.filter((r) => r.role === "signer" || r.role === "approver").length} signataire{recipients.filter((r) => r.role === "signer" || r.role === "approver").length > 1 ? "s" : ""}
        </span>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

type RowProps = {
  recipient: Recipient;
  index: number;
  count: number;
  sequential: boolean;
  tone: string;
  errors?: { name?: string; email?: string };
  onBlur: () => void;
  onChange: (patch: Partial<Recipient>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
};

const FIELD =
  "h-9 w-full min-w-0 rounded-md bg-input/70 px-2.5 text-[13px] text-foreground outline-none transition-[background-color,box-shadow] placeholder:text-muted-foreground hover:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none";

function Row({ recipient: r, index, count, sequential, tone, errors, onBlur, onChange, onMove, onRemove }: RowProps) {
  const controls = useDragControls();
  const reduce = useReducedMotion();
  const ids = { name: React.useId(), email: React.useId(), role: React.useId(), err: React.useId() };

  return (
    <Reorder.Item
      value={r.id}
      dragListener={false}
      dragControls={controls}
      as="li"
      data-recipient={r.id}
      layout={reduce ? undefined : "position"}
      className="relative list-none rounded-xl bg-surface-1"
      whileDrag={{ scale: 1.01, zIndex: 5 }}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 p-2.5 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.2fr)_150px_auto] sm:items-center">
        <div className="flex items-center gap-1.5 self-center">
          <button
            type="button"
            aria-label={`Déplacer ${r.name || "le destinataire"}`}
            title="Glisser pour réordonner"
            onPointerDown={(e) => controls.start(e)}
            className="hidden h-9 w-5 cursor-grab touch-none place-items-center rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing sm:grid"
            tabIndex={-1}
          >
            <SignIcon name="grip" />
          </button>
          <span className="relative grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white" style={{ background: tone, ...inkOn(tone) }}>
            {initialsOf(r.name || r.email || "?")}
            {sequential && (
              <span className="absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-full bg-surface-1 font-mono text-[9px] text-foreground tabular-nums" aria-label={`Position ${index + 1}`}>
                {index + 1}
              </span>
            )}
          </span>
        </div>

        <div className="grid gap-1 max-sm:col-span-1">
          <label htmlFor={ids.name} className="sr-only">
            Nom
          </label>
          <input
            id={ids.name}
            className={FIELD}
            value={r.name}
            placeholder="Nom complet"
            autoComplete="off"
            aria-invalid={Boolean(errors?.name) || undefined}
            aria-describedby={errors?.name ? ids.err : undefined}
            onChange={(e) => onChange({ name: e.target.value })}
            onBlur={onBlur}
          />
        </div>

        <div className="grid gap-1 max-sm:col-span-2 max-sm:col-start-2 max-sm:row-start-2">
          <label htmlFor={ids.email} className="sr-only">
            E-mail
          </label>
          <input
            id={ids.email}
            type="email"
            inputMode="email"
            className={FIELD}
            value={r.email}
            placeholder="adresse@exemple.com"
            autoComplete="off"
            aria-invalid={Boolean(errors?.email) || undefined}
            aria-describedby={errors?.email ? ids.err : undefined}
            onChange={(e) => onChange({ email: e.target.value })}
            onBlur={onBlur}
          />
        </div>

        <div className="relative max-sm:col-span-2 max-sm:col-start-2 max-sm:row-start-3">
          <label htmlFor={ids.role} className="sr-only">
            Rôle
          </label>
          <select id={ids.role} value={r.role} onChange={(e) => onChange({ role: e.target.value as RecipientRole })} className={cn(FIELD, "cursor-pointer appearance-none pr-7")} title={ROLE_HINTS[r.role]}>
            {RECIPIENT_ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m7 10 5 5 5-5" />
          </svg>
        </div>

        <div className="flex items-center gap-0.5 self-center max-sm:col-start-3 max-sm:row-start-1">
          <IconButton label="Monter" data-move="up" disabled={index === 0} onClick={() => onMove(-1)}>
            <SignIcon name="arrowUp" />
          </IconButton>
          <IconButton label="Descendre" data-move="down" disabled={index === count - 1} onClick={() => onMove(1)}>
            <SignIcon name="arrowDown" />
          </IconButton>
          <IconButton label={`Retirer ${r.name || "le destinataire"}`} onClick={onRemove} disabled={count <= 1}>
            <SignIcon name="trash" />
          </IconButton>
        </div>
      </div>
      {(errors?.name || errors?.email) && (
        <p id={ids.err} className="px-3 pb-2.5 text-[12px] text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] sm:pl-[60px]">
          {[errors.name, errors.email].filter(Boolean).join(" · ")}
        </p>
      )}
    </Reorder.Item>
  );
}

function IconButton({ label, children, ...props }: { label: string; children: React.ReactNode } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-30"
      {...props}
    >
      {children}
    </button>
  );
}

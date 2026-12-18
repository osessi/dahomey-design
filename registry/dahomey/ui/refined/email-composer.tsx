"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Initials, Rosette } from "@/components/dahomey/refined/refined-ui";
import { formatBytes, renderTemplate } from "@/components/dahomey/refined/screens-core";

export type ComposerTemplate = { id: string; name: string; subject: string; body: string };
export type Attachment = { name: string; size: number };
export type OutgoingEmail = { to: string[]; cc: string[]; subject: string; body: string; attachments: Attachment[]; sendAt: string | null };

const TEXT = {
  fr: {
    to: "À",
    cc: "Cc",
    addCc: "Ajouter Cc",
    newMessage: "Nouveau message",
    subject: "Objet",
    body: "Message",
    template: "Modèle",
    none: "Sans modèle",
    attach: "Joindre",
    remove: (n: string) => `Retirer ${n}`,
    removeAtt: (n: string) => `Retirer la pièce jointe ${n}`,
    later: "Programmer",
    sendAt: "Envoyer le",
    send: "Envoyer",
    schedule: "Programmer l'envoi",
    invalid: (v: string) => `« ${v} » n'est pas une adresse valide`,
    needTo: "Ajoute au moins un destinataire",
    sent: "Message envoyé",
    scheduled: (d: string) => `Envoi programmé le ${d}`,
    hint: "Entrée ou virgule pour ajouter",
    history: "Envois",
    status: { scheduled: "Programmé", sent: "Envoyé", opened: "Ouvert", clicked: "Lien ouvert", bounced: "Rejeté" },
  },
  en: {
    to: "To",
    cc: "Cc",
    addCc: "Add Cc",
    newMessage: "New message",
    subject: "Subject",
    body: "Message",
    template: "Template",
    none: "No template",
    attach: "Attach",
    remove: (n: string) => `Remove ${n}`,
    removeAtt: (n: string) => `Remove attachment ${n}`,
    later: "Schedule",
    sendAt: "Send on",
    send: "Send",
    schedule: "Schedule sending",
    invalid: (v: string) => `“${v}” is not a valid address`,
    needTo: "Add at least one recipient",
    sent: "Message sent",
    scheduled: (d: string) => `Sending scheduled for ${d}`,
    hint: "Enter or comma to add",
    history: "Sent",
    status: { scheduled: "Scheduled", sent: "Sent", opened: "Opened", clicked: "Link opened", bounced: "Bounced" },
  },
};

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/;

/** Splits a typed string of addresses into valid and invalid ones. */
export function parseAddresses(text: string): { valid: string[]; invalid: string[] } {
  const parts = text
    .split(/[\s,;]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  return { valid: parts.filter((p) => EMAIL.test(p)), invalid: parts.filter((p) => !EMAIL.test(p)) };
}

function Recipients({
  label,
  value,
  onChange,
  t,
  autoFocus,
  trailing,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  t: (typeof TEXT)["fr"];
  autoFocus?: boolean;
  trailing?: React.ReactNode;
}) {
  const [draft, setDraft] = React.useState("");
  const [error, setError] = React.useState("");
  const id = React.useId();
  const commit = (text: string) => {
    const { valid, invalid } = parseAddresses(text);
    if (valid.length) onChange([...value, ...valid.filter((v) => !value.includes(v))]);
    setError(invalid.length ? t.invalid(invalid[0]) : "");
    setDraft(invalid.join(" "));
  };
  return (
    <div className="grid gap-1">
      <div className="flex min-h-10 flex-wrap items-center gap-1 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] py-1.5">
        <label htmlFor={id} className="w-12 shrink-0 text-[12.5px] text-muted-foreground">
          {label}
        </label>
        {value.map((v) => (
          <span key={v} className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[var(--surface-2,var(--muted))] pr-1 pl-1.5 text-[12.5px]">
            <Initials name={v.split("@")[0].replace(/[._-]/g, " ")} size={18} />
            {v}
            <button
              type="button"
              aria-label={t.remove(v)}
              onClick={() => onChange(value.filter((x) => x !== v))}
              className={cn("grid size-5 place-items-center rounded text-muted-foreground hover:text-foreground", FOCUS)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
                <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </span>
        ))}
        <input
          id={id}
          type="text"
          inputMode="email"
          autoComplete="email"
          autoFocus={autoFocus}
          value={draft}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-h`}
          onChange={(e) => {
            const v = e.target.value;
            if (/[,;]\s*$/.test(v)) commit(v);
            else setDraft(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              e.preventDefault();
              commit(draft);
            } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => draft.trim() && commit(draft)}
          className="h-7 min-w-[140px] flex-1 bg-transparent text-[13.5px] outline-none"
        />
        {trailing}
      </div>
      <p id={`${id}-h`} className={cn("text-[11.5px]", error ? "text-destructive" : "sr-only")}>
        {error || t.hint}
      </p>
    </div>
  );
}

/**
 * An e-mail composer for an app that writes to its customers: recipients as chips (typed,
 * pasted, checked), an optional Cc, a template that fills the subject and the message with the
 * contact's values, attachments, and either « Send » or a scheduled time. It hands you the
 * finished message; sending is yours.
 */
export function EmailComposer({
  templates = [],
  defaultTemplate,
  values = {},
  defaultTo = [],
  attachments: initialAttachments = [],
  onSend,
  onAttach,
  locale = "fr",
  className,
}: {
  templates?: ComposerTemplate[];
  /** The template applied at first render. */
  defaultTemplate?: string;
  /** Values for the template variables: { prenom: "Awa" }. */
  values?: Record<string, string>;
  defaultTo?: string[];
  attachments?: Attachment[];
  onSend?: (email: OutgoingEmail) => void | Promise<void>;
  /** Called by « Attach »: return the files to add (from your picker). */
  onAttach?: () => Attachment[] | Promise<Attachment[]>;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const uid = React.useId();
  const [to, setTo] = React.useState<string[]>(defaultTo);
  const [cc, setCc] = React.useState<string[]>([]);
  const [showCc, setShowCc] = React.useState(false);
  const start = templates.find((x) => x.id === defaultTemplate);
  const [tplId, setTplId] = React.useState(start?.id ?? "");
  const [subject, setSubject] = React.useState(start ? renderTemplate(start.subject, values) : "");
  const [body, setBody] = React.useState(start ? renderTemplate(start.body, values) : "");
  const [files, setFiles] = React.useState<Attachment[]>(initialAttachments);
  const [later, setLater] = React.useState(false);
  const [when, setWhen] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = React.useState("");

  const applyTemplate = (id: string) => {
    setTplId(id);
    const tpl = templates.find((x) => x.id === id);
    if (!tpl) return;
    setSubject(renderTemplate(tpl.subject, values));
    setBody(renderTemplate(tpl.body, values));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!to.length) {
      setError(t.needTo);
      return;
    }
    setError("");
    setStatus("sending");
    await onSend?.({ to, cc, subject, body, attachments: files, sendAt: later && when ? when : null });
    setStatus("done");
  };

  if (status === "done")
    return (
      <div role="status" className={cn("grid justify-items-center gap-2 rounded-xl bg-[var(--surface-1,var(--card))] p-8 text-center", className)}>
        <Rosette size={28} />
        <p className="text-[15px] font-semibold">
          {later && when ? t.scheduled(new Date(when).toLocaleString(locale === "fr" ? "fr-FR" : "en-US", { dateStyle: "long", timeStyle: "short" })) : t.sent}
        </p>
        <p className="text-[13px] text-muted-foreground">{to.join(", ")}</p>
      </div>
    );

  return (
    <form onSubmit={submit} aria-label={subject || t.subject} className={cn("@container w-full rounded-xl bg-[var(--surface-1,var(--card))]", className)}>
      <div className="grid gap-0 px-4 pt-1">
        {templates.length ? (
          <div className="flex items-center justify-between gap-2 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] py-2">
            <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.newMessage}</span>
            <select
              aria-label={t.template}
              value={tplId}
              onChange={(e) => applyTemplate(e.target.value)}
              className={cn("h-7 max-w-[60%] min-w-0 rounded-md bg-[var(--surface-2,var(--muted))] px-2 text-[12px]", FOCUS)}
            >
              <option value="">{t.none}</option>
              {templates.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <Recipients
          label={t.to}
          value={to}
          onChange={setTo}
          t={t}
          trailing={
            !showCc ? (
              <button type="button" onClick={() => setShowCc(true)} className={cn("ml-auto rounded px-1.5 py-0.5 text-[12px] text-muted-foreground hover:text-foreground", FOCUS)}>
                {t.addCc}
              </button>
            ) : null
          }
        />
        {showCc ? <Recipients label={t.cc} value={cc} onChange={setCc} t={t} autoFocus /> : null}
        <div className="flex items-center gap-1 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
          <label htmlFor={`${uid}-s`} className="w-12 shrink-0 text-[12.5px] text-muted-foreground">
            {t.subject}
          </label>
          <input id={`${uid}-s`} value={subject} onChange={(e) => setSubject(e.target.value)} className="h-10 min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none" />
        </div>
        <label htmlFor={`${uid}-b`} className="sr-only">
          {t.body}
        </label>
        <textarea
          id={`${uid}-b`}
          rows={8}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="resize-y bg-transparent py-3 text-[14px] leading-relaxed outline-none"
        />
      </div>

      {files.length ? (
        <ul className="flex flex-wrap gap-1.5 px-4 pb-3">
          {files.map((f) => (
            <li key={f.name} className="inline-flex h-8 items-center gap-2 rounded-md bg-[var(--surface-2,var(--muted))] pr-1 pl-2.5 text-[12.5px]">
              <span className="max-w-[180px] truncate">{f.name}</span>
              <span className="font-mono text-[10.5px] text-muted-foreground">{formatBytes(f.size, locale)}</span>
              <button
                type="button"
                aria-label={t.removeAtt(f.name)}
                onClick={() => setFiles((l) => l.filter((x) => x !== f))}
                className={cn("grid size-6 place-items-center rounded text-muted-foreground hover:text-foreground", FOCUS)}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
                  <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] px-3 py-2.5">
        {onAttach ? (
          <button
            type="button"
            onClick={async () => {
              const more = await onAttach();
              setFiles((l) => [...l, ...more.filter((m) => !l.some((x) => x.name === m.name))]);
            }}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground",
              FOCUS,
            )}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
              <path
                d="M10.5 4.5 5.8 9.2a1.4 1.4 0 0 0 2 2l5-5a2.8 2.8 0 0 0-4-4l-5.2 5.2a4.2 4.2 0 0 0 6 6L13 9.9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            {t.attach}
          </button>
        ) : null}
        <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[12.5px] text-muted-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring">
          <input type="checkbox" checked={later} onChange={(e) => setLater(e.target.checked)} className="size-3.5 accent-[var(--primary)]" />
          {t.later}
        </label>
        {later ? (
          <input
            type="datetime-local"
            aria-label={t.sendAt}
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            className={cn("h-8 rounded-md bg-[var(--surface-2,var(--muted))] px-2 font-mono text-[12px]", FOCUS)}
          />
        ) : null}
        {error ? (
          <p role="alert" className="text-[12.5px] text-destructive">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={status === "sending" || (later && !when)}
          className={cn("ml-auto inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-[13.5px] font-medium text-primary-foreground disabled:opacity-50", FOCUS)}
        >
          {later ? t.schedule : t.send}
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </form>
  );
}

export type SentEmail = { id: string; to: string; subject: string; at: string; status: keyof (typeof TEXT)["fr"]["status"] };

/** The history of sent messages: one row each with the recipient, the subject, the time and a status that says how far it went. */
export function EmailHistory({ items, locale = "fr", className }: { items: SentEmail[]; locale?: "fr" | "en"; className?: string }) {
  const t = TEXT[locale];
  const order = ["scheduled", "sent", "opened", "clicked"] as const;
  return (
    <section aria-label={t.history} className={cn("w-full rounded-xl bg-[var(--surface-1,var(--card))] p-2", className)}>
      <ul className="grid gap-px">
        {items.map((m) => {
          const reached = m.status === "bounced" ? 1 : order.indexOf(m.status as (typeof order)[number]) + 1;
          return (
            <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-2.5 py-2 hover:bg-[var(--surface-2,var(--muted))]">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium">{m.subject}</p>
                <p className="truncate text-[12px] text-muted-foreground">
                  {m.to} · {m.at}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="hidden gap-[3px] sm:flex">
                  {order.slice(1).map((s, i) => (
                    <span
                      key={s}
                      className="h-1.5 w-3 rounded-[1px]"
                      style={{
                        backgroundColor:
                          m.status === "bounced"
                            ? i === 0
                              ? "var(--destructive)"
                              : "color-mix(in srgb, var(--foreground) 10%, transparent)"
                            : i + 1 < reached
                              ? "var(--primary)"
                              : "color-mix(in srgb, var(--foreground) 10%, transparent)",
                      }}
                    />
                  ))}
                </span>
                <span
                  className={cn(
                    "w-[84px] text-right font-mono text-[10.5px] tracking-[0.04em] uppercase",
                    m.status === "bounced" ? "text-destructive" : m.status === "scheduled" ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  {t.status[m.status]}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

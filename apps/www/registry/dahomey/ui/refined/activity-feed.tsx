"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatBytes, groupByDay } from "@/components/dahomey/refined/kit-core";
import { FOCUS, Initials, Rosette } from "@/components/dahomey/refined/refined-ui";

export type ActivityKind = "created" | "sent" | "viewed" | "reminder" | "comment" | "paid" | "signed" | "attachment" | "status";

export type ActivityEvent = {
  id: string;
  kind: ActivityKind;
  /** ISO date-time. */
  at: string;
  actor: string;
  /** « a envoyé la facture à Coopérative Agbo ». */
  text: string;
  /** A comment's body. */
  quote?: string;
};

export type Attachment = { id: string; name: string; size: number; href?: string; by?: string };

const TEXT = {
  fr: {
    activity: "Activité",
    attachments: "Pièces jointes",
    none: "Aucune pièce jointe.",
    add: "Joindre un fichier",
    remove: (n: string) => `Retirer ${n}`,
    download: (n: string) => `Télécharger ${n}`,
    comment: "Écrire un commentaire",
    send: "Publier",
    placeholder: "Un mot pour l'équipe…",
    you: "Toi",
    commented: "a commenté",
    attached: (n: string) => `a joint ${n}`,
    removed: (n: string) => `${n} retiré`,
  },
  en: {
    activity: "Activity",
    attachments: "Attachments",
    none: "No attachment.",
    add: "Attach a file",
    remove: (n: string) => `Remove ${n}`,
    download: (n: string) => `Download ${n}`,
    comment: "Write a comment",
    send: "Post",
    placeholder: "A note for the team…",
    you: "You",
    commented: "commented",
    attached: (n: string) => `attached ${n}`,
    removed: (n: string) => `${n} removed`,
  },
};

const ICONS: Record<ActivityKind, React.ReactNode> = {
  created: <path d="M8 3.5v9M3.5 8h9" />,
  sent: <path d="M2.8 7.6 13.2 3l-4.6 10.4-1.6-4.2z" />,
  viewed: (
    <>
      <path d="M1.8 8s2.3-4.2 6.2-4.2S14.2 8 14.2 8s-2.3 4.2-6.2 4.2S1.8 8 1.8 8z" />
      <circle cx="8" cy="8" r="1.8" />
    </>
  ),
  reminder: <path d="M4 11.5V7.2a4 4 0 0 1 8 0v4.3l1 1H3zM6.8 13.6a1.4 1.4 0 0 0 2.4 0" />,
  comment: <path d="M3 3.5h10v7H7l-3 2.5v-2.5H3z" />,
  paid: <path d="M3.5 8.2 6.6 11.3 12.5 4.8" />,
  signed: <path d="M2.5 12c2-4 3.5-7.5 4.6-7.5 1.4 0-1.6 7.5.2 7.5 1 0 1.6-2.2 2.6-2.2.8 0 .6 2.2 1.8 2.2h1.8" />,
  attachment: <path d="M10.5 5.5 6 10a1.4 1.4 0 0 0 2 2l5-5a2.8 2.8 0 0 0-4-4L4 8a4.2 4.2 0 0 0 6 6l3.5-3.5" />,
  status: <path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5" />,
};

/**
 * The history of a document (an invoice, a quote, a contract) beside its attachments: events
 * grouped by day, newest first, each with its mark, who did it, what and when; comments quoted
 * in full; a payment or a signature ends on the rosette. Attachments can be downloaded,
 * removed and added (the picker is yours: `onAttach`); a comment box posts to the feed.
 */
export function ActivityFeed({
  events,
  attachments = [],
  now,
  me,
  onAttach,
  onRemove,
  onComment,
  locale = "fr",
  className,
}: {
  events: ActivityEvent[];
  attachments?: Attachment[];
  /** The time « today » is read against; now by default. */
  now?: Date;
  /** The current user's name, for the comment box and new events. */
  me?: string;
  /** Called with the files picked; return what to list (uploaded names and sizes). */
  onAttach?: (files: File[]) => Attachment[] | void;
  onRemove?: (id: string) => void;
  onComment?: (text: string) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const [list, setList] = React.useState(events);
  const [files, setFiles] = React.useState(attachments);
  const [draft, setDraft] = React.useState("");
  const [announce, setAnnounce] = React.useState("");
  const [clock] = React.useState(() => now ?? new Date());
  const picker = React.useRef<HTMLInputElement>(null);
  const id = React.useId();
  const who = me ?? t.you;

  const push = (e: Omit<ActivityEvent, "id" | "at" | "actor">) => setList((l) => [{ ...e, id: `${Date.now()}-${l.length}`, at: new Date().toISOString(), actor: who }, ...l]);

  const groups = groupByDay(list, now ?? clock, locale);

  return (
    <div className={cn("@container", className)}>
      <div className="grid gap-6 text-foreground @xl:grid-cols-[minmax(0,1fr)_220px]">
        <section aria-labelledby={`${id}-a`} className="min-w-0">
          <h3 id={`${id}-a`} className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
            {t.activity}
          </h3>
          <form
            className="mt-3 flex items-start gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              const text = draft.trim();
              if (!text) return;
              push({ kind: "comment", text: t.commented, quote: text });
              onComment?.(text);
              setDraft("");
            }}
          >
            <Initials name={who} size={28} className="mt-1" />
            <label htmlFor={`${id}-c`} className="sr-only">
              {t.comment}
            </label>
            <textarea
              id={`${id}-c`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
              }}
              rows={1}
              placeholder={t.placeholder}
              className="min-h-9 flex-1 resize-none rounded-lg bg-transparent px-3 py-2 text-[13px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring)]"
            />
            <button type="submit" disabled={!draft.trim()} className={cn("h-9 rounded-lg bg-primary px-3 text-[12.5px] font-medium text-primary-foreground disabled:opacity-40", FOCUS)}>
              {t.send}
            </button>
          </form>
          <div className="mt-5 grid gap-5">
            {groups.map((g) => (
              <div key={g.key}>
                <p className="mb-2 text-[12px] font-medium text-muted-foreground first-letter:uppercase">{g.label}</p>
                <ol className="relative grid grid-cols-[minmax(0,1fr)] gap-3.5 before:absolute before:top-2 before:bottom-2 before:left-[13.5px] before:w-px before:bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]">
                  {g.items.map((e) => {
                    const final = e.kind === "paid" || e.kind === "signed";
                    return (
                      <li key={e.id} className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-3">
                        <span
                          aria-hidden="true"
                          className="relative z-[1] grid size-7 place-items-center rounded-full bg-[var(--surface-1,var(--card))] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)]"
                        >
                          {final ? (
                            <Rosette size={22} />
                          ) : (
                            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                              {ICONS[e.kind]}
                            </svg>
                          )}
                        </span>
                        <div className="min-w-0 pt-1">
                          <p className="text-[13px] leading-snug">
                            <span className="font-medium">{e.actor}</span> <span className="text-muted-foreground">{e.text}</span>
                            <time dateTime={e.at} className="ml-2 font-mono text-[10.5px] text-muted-foreground">
                              {new Date(e.at).toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" })}
                            </time>
                          </p>
                          {e.quote ? <p className="mt-1.5 rounded-lg bg-[var(--surface-2,var(--muted))] px-3 py-2 text-[13px] leading-relaxed whitespace-pre-line">{e.quote}</p> : null}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby={`${id}-f`} className="min-w-0 @xl:border-l @xl:border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] @xl:pl-5">
          <h3 id={`${id}-f`} className="flex items-center justify-between font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
            {t.attachments}
            <span>{files.length}</span>
          </h3>
          {files.length ? (
            <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-1.5">
              {files.map((f) => {
                const ext = f.name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "";
                return (
                  <li key={f.id} className="group flex items-center gap-2.5 rounded-lg p-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                    <span
                      aria-hidden="true"
                      className="grid h-8 w-7 shrink-0 place-items-end rounded-[3px] bg-[var(--surface-2,var(--muted))] p-0.5 pb-1 font-mono text-[7.5px] font-semibold text-muted-foreground [clip-path:polygon(0_0,72%_0,100%_24%,100%_100%,0_100%)]"
                    >
                      {ext}
                    </span>
                    <span className="min-w-0 flex-1">
                      {f.href ? (
                        <a href={f.href} download className={cn("block truncate rounded text-[12.5px] font-medium hover:underline hover:underline-offset-4", FOCUS)} aria-label={t.download(f.name)}>
                          {f.name}
                        </a>
                      ) : (
                        <span className="block truncate text-[12.5px] font-medium">{f.name}</span>
                      )}
                      <span className="block font-mono text-[10.5px] text-muted-foreground">
                        {formatBytes(f.size, locale)}
                        {f.by ? ` · ${f.by}` : ""}
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={t.remove(f.name)}
                      onClick={() => {
                        setFiles((l) => l.filter((x) => x.id !== f.id));
                        setAnnounce(t.removed(f.name));
                        onRemove?.(f.id);
                      }}
                      className={cn("grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
                    >
                      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                        <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-[12.5px] text-muted-foreground">{t.none}</p>
          )}
          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
          <input
            ref={picker}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              const picked = [...(e.target.files ?? [])];
              if (!picked.length) return;
              const added = onAttach?.(picked) ?? picked.map((f, i) => ({ id: `${Date.now()}-${i}`, name: f.name, size: f.size, by: who }));
              setFiles((l) => [...l, ...added]);
              for (const a of added) push({ kind: "attachment", text: t.attached(a.name) });
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => picker.current?.click()}
            className={cn(
              "mt-2 flex h-9 w-full items-center justify-center gap-2 rounded-lg text-[12.5px] font-medium text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] [background-image:none] hover:text-foreground",
              FOCUS,
            )}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
              <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            {t.add}
          </button>
        </section>
      </div>
    </div>
  );
}

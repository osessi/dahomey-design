"use client";

import * as React from "react";
import { CalendarDays, ChevronDown, ChevronUp, Mail, MessageSquareText, Phone, Repeat2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FOCUS, Initials } from "@/components/dahomey/refined/refined-ui";

export type RecordActivity = { id: string; kind: "call" | "email" | "note" | "stage" | "meeting"; text: string; at: string; by?: string };
export type RecordData = {
  name: string;
  role?: string;
  company?: string;
  email?: string;
  phone?: string;
  stage: string;
  /** The deal size, as you want it printed. */
  value?: string;
  owner?: string;
  tags?: string[];
  fields?: { label: string; value: string }[];
  activity: RecordActivity[];
};

const KIND_ICON = { call: Phone, email: Mail, note: MessageSquareText, stage: Repeat2, meeting: CalendarDays } as const;

/**
 * The record of a contact or a deal, in a sheet that slides in from the right: who it is, the
 * stage as a row of steps you can move along, call / e-mail / note at hand, then two tabs: the
 * activity (a note box on top, Ctrl+Enter adds) and the details. Previous and next walk through
 * a list without closing. A modal dialog: Escape closes, focus goes back where it was.
 */
export function RecordDrawer({
  open,
  onOpenChange,
  record,
  stages,
  onStageChange,
  onAddNote,
  position,
  onPrev,
  onNext,
  labels = {},
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: RecordData;
  stages: { id: string; label: string }[];
  onStageChange?: (stage: string) => void;
  onAddNote?: (text: string) => void;
  /** « 3 / 12 » in the bar, when the sheet walks a list. */
  position?: { index: number; total: number };
  onPrev?: () => void;
  onNext?: () => void;
  labels?: Partial<Record<"close" | "prev" | "next" | "call" | "email" | "note" | "activity" | "details" | "notePlaceholder" | "add" | "stage" | "value" | "owner" | "empty" | "shortcut" | "phone" | "mail", string>>;
  className?: string;
}) {
  const L = {
    close: "Fermer",
    prev: "Fiche précédente",
    next: "Fiche suivante",
    call: "Appeler",
    email: "E-mail",
    note: "Note",
    activity: "Activité",
    details: "Fiche",
    notePlaceholder: "Écrire une note…",
    add: "Ajouter",
    stage: "Étape",
    value: "Montant",
    owner: "Suivi par",
    empty: "Rien pour l'instant.",
    shortcut: "Ctrl + Entrée",
    phone: "Téléphone",
    mail: "E-mail",
    ...labels,
  };
  const dialog = React.useRef<HTMLDialogElement>(null);
  const note = React.useRef<HTMLTextAreaElement>(null);
  const [tab, setTab] = React.useState<"activity" | "details">("activity");
  const [draft, setDraft] = React.useState("");
  const titleId = React.useId();
  const tabIds = React.useId();

  React.useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    }
    if (!open && d.open) {
      if (typeof d.close === "function") d.close();
      else d.removeAttribute("open");
    }
  }, [open]);

  React.useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => onOpenChange(false);
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, [onOpenChange]);

  const focusNote = () => {
    setTab("activity");
    window.setTimeout(() => note.current?.focus(), 0);
  };
  const stageIndex = stages.findIndex((s) => s.id === record.stage);
  const add = () => {
    const text = draft.trim();
    if (!text) return;
    onAddNote?.(text);
    setDraft("");
  };

  const actionCls = cn("flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--surface-2,var(--muted))] text-[13px] font-medium hover:bg-[var(--surface-3,var(--accent))] [&_svg]:size-4", FOCUS);
  const iconBtn = cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground disabled:opacity-40 [&_svg]:size-4", FOCUS);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      className={cn(
        "fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(480px,100vw)] max-w-none bg-[var(--surface-1,var(--card))] p-0 text-foreground shadow-[-24px_0_48px_-32px_rgb(0_0_0/0.5)] transition-[translate,display,overlay] transition-discrete duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] backdrop:bg-black/45 open:translate-x-0 motion-reduce:transition-none starting:open:translate-x-full",
        "translate-x-full",
        className,
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-12 shrink-0 items-center gap-1 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-3">
          {onPrev ? (
            <button type="button" onClick={onPrev} aria-label={L.prev} className={iconBtn}>
              <ChevronUp />
            </button>
          ) : null}
          {onNext ? (
            <button type="button" onClick={onNext} aria-label={L.next} className={iconBtn}>
              <ChevronDown />
            </button>
          ) : null}
          {position ? (
            <span className="ml-1 font-mono text-[11px] text-muted-foreground tabular-nums">
              {position.index} / {position.total}
            </span>
          ) : null}
          <button type="button" onClick={() => onOpenChange(false)} aria-label={L.close} className={cn(iconBtn, "ml-auto")}>
            <X />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid gap-5 px-5 pt-5 pb-4">
            <div className="flex items-center gap-3.5">
              <Initials name={record.name} size={48} />
              <div className="min-w-0">
                <h2 id={titleId} className="truncate text-[19px] leading-tight font-semibold tracking-[-0.02em]">
                  {record.name}
                </h2>
                <p className="truncate text-[13px] text-muted-foreground">{[record.role, record.company].filter(Boolean).join(" · ")}</p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)] text-[13px]">
              {record.value ? (
                <div className="bg-[var(--surface-1,var(--card))] px-3 py-2.5">
                  <dt className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{L.value}</dt>
                  <dd className="mt-0.5 text-[15px] font-semibold tabular-nums">{record.value}</dd>
                </div>
              ) : null}
              {record.owner ? (
                <div className="bg-[var(--surface-1,var(--card))] px-3 py-2.5">
                  <dt className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{L.owner}</dt>
                  <dd className="mt-0.5 flex items-center gap-2 font-medium">
                    <Initials name={record.owner} size={18} />
                    <span className="truncate">{record.owner}</span>
                  </dd>
                </div>
              ) : null}
            </dl>

            <div>
              <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{L.stage}</p>
              <ol className="mt-2 flex gap-1">
                {stages.map((s, i) => (
                  <li key={s.id} className="min-w-0 flex-1">
                    <button
                      type="button"
                      aria-current={i === stageIndex ? "step" : undefined}
                      onClick={() => onStageChange?.(s.id)}
                      title={s.label}
                      className={cn("group/st grid w-full gap-1.5 rounded-md pt-1 text-left", FOCUS)}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-1.5 rounded-full transition-colors motion-reduce:transition-none",
                          i <= stageIndex ? "bg-primary" : "bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] group-hover/st:bg-[color-mix(in_srgb,var(--foreground)_24%,transparent)]",
                        )}
                      />
                      <span className={cn("truncate text-[11.5px]", i === stageIndex ? "font-semibold text-foreground" : "text-muted-foreground")}>{s.label}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {record.phone ? (
                <a href={`tel:${record.phone.replace(/\s+/g, "")}`} className={actionCls}>
                  <Phone />
                  {L.call}
                </a>
              ) : null}
              {record.email ? (
                <a href={`mailto:${record.email}`} className={actionCls}>
                  <Mail />
                  {L.email}
                </a>
              ) : null}
              <button type="button" onClick={focusNote} className={actionCls}>
                <MessageSquareText />
                {L.note}
              </button>
            </div>
          </div>

          <div role="tablist" aria-label={record.name} className="sticky top-0 z-10 flex gap-1 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] bg-[var(--surface-1,var(--card))] px-4">
            {(["activity", "details"] as const).map((t) => (
              <button
                key={t}
                id={`${tabIds}-${t}`}
                role="tab"
                type="button"
                aria-selected={tab === t}
                aria-controls={`${tabIds}-${t}-p`}
                tabIndex={tab === t ? 0 : -1}
                onClick={() => setTab(t)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    const next = tab === "activity" ? "details" : "activity";
                    setTab(next);
                    (e.currentTarget.parentElement?.querySelector(`#${CSS.escape(`${tabIds}-${next}`)}`) as HTMLElement | null)?.focus();
                  }
                }}
                className="relative h-10 px-2 text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-selected:font-medium aria-selected:text-foreground aria-selected:after:absolute aria-selected:after:inset-x-1 aria-selected:after:-bottom-px aria-selected:after:h-0.5 aria-selected:after:bg-primary"
              >
                {t === "activity" ? L.activity : L.details}
                {t === "activity" ? <span className="ml-1.5 font-mono text-[10.5px] text-muted-foreground">{record.activity.length}</span> : null}
              </button>
            ))}
          </div>

          {tab === "activity" ? (
            <div id={`${tabIds}-activity-p`} role="tabpanel" aria-labelledby={`${tabIds}-activity`} className="grid gap-5 px-5 py-5">
              <div className="rounded-xl shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] has-focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring)]">
                <textarea
                  ref={note}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      add();
                    }
                  }}
                  rows={2}
                  aria-label={L.note}
                  placeholder={L.notePlaceholder}
                  className="block w-full resize-none bg-transparent px-3 pt-2.5 text-[13.5px] outline-none placeholder:text-muted-foreground"
                />
                <div className="flex items-center justify-between px-2 pb-2">
                  <span className="font-mono text-[10.5px] text-muted-foreground">{L.shortcut}</span>
                  <button type="button" onClick={add} disabled={!draft.trim()} className={cn("h-7 rounded-md bg-foreground px-2.5 text-[12px] font-medium text-background disabled:opacity-40", FOCUS)}>
                    {L.add}
                  </button>
                </div>
              </div>
              {record.activity.length ? (
                <ol className="relative grid gap-5 before:absolute before:top-2 before:bottom-2 before:left-[13px] before:w-px before:bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]">
                  {record.activity.map((a) => {
                    const Icon = KIND_ICON[a.kind];
                    return (
                      <li key={a.id} className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-3">
                        <span aria-hidden="true" className="relative grid size-7 place-items-center rounded-full bg-[var(--surface-2,var(--muted))] text-muted-foreground [&_svg]:size-3.5">
                          <Icon />
                        </span>
                        <div className="min-w-0 pt-0.5">
                          <p className="text-[13.5px] leading-snug">{a.text}</p>
                          <p className="mt-1 font-mono text-[10.5px] text-muted-foreground">{[a.by, a.at].filter(Boolean).join(" · ")}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="text-[13px] text-muted-foreground">{L.empty}</p>
              )}
            </div>
          ) : (
            <div id={`${tabIds}-details-p`} role="tabpanel" aria-labelledby={`${tabIds}-details`} className="grid gap-5 px-5 py-5">
              <dl className="grid text-[13px]">
                {[...(record.email ? [{ label: L.mail, value: record.email }] : []), ...(record.phone ? [{ label: L.phone, value: record.phone }] : []), ...(record.fields ?? [])].map((f) => (
                  <div key={f.label} className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] py-2.5">
                    <dt className="text-muted-foreground">{f.label}</dt>
                    <dd className="truncate font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
              {record.tags?.length ? (
                <ul className="flex flex-wrap gap-1.5">
                  {record.tags.map((t) => (
                    <li key={t} className="rounded-full bg-[var(--surface-2,var(--muted))] px-2.5 py-1 text-[12px]">
                      {t}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

"use client";

/*
 * Attendance sheet (« feuille d'émargement »): participants down the side, one
 * column per time slot. Each person signs their own cell (the pad grows out of
 * it) or is marked absent; each slot keeps its count; the whole sheet exports to
 * a PDF with the signatures in it.
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/dahomey/button";
import { cn } from "@/lib/utils";
import { attendancePdf, isAbsent, isSigned, markKey, slotTotals, type AttendanceMark, type AttendanceParticipant, type AttendanceSession, type AttendanceSlot } from "./attendance-pdf";
import { downloadPdf, initialsOf } from "./sign-core";
import { SignIcon, SignRosette } from "./sign-icons";
import { PAPER, SignatureDialog, SignatureImage, type SignatureFont } from "./signature-pad";

export type { AttendanceMark, AttendanceParticipant, AttendanceSession, AttendanceSlot };

export type AttendanceSheetProps = {
  session: AttendanceSession;
  slots: AttendanceSlot[];
  participants: AttendanceParticipant[];
  marks: Record<string, AttendanceMark | undefined>;
  onMarksChange: (marks: Record<string, AttendanceMark | undefined>) => void;
  /** Whether a slot can be signed now (e.g. only during its hours). All open by default. */
  isSlotOpen?: (slot: AttendanceSlot) => boolean;
  /** Extra actions in the header, e.g. a QR code card. */
  actions?: React.ReactNode;
  fonts?: SignatureFont[];
  /** Clock for signatures (defaults to now). */
  now?: () => Date;
  locale?: string;
  className?: string;
};

export function AttendanceSheet({ session, slots, participants, marks, onMarksChange, isSlotOpen = () => true, actions, fonts, now = () => new Date(), locale = "fr-FR", className }: AttendanceSheetProps) {
  const [signing, setSigning] = React.useState<{ participant: AttendanceParticipant; slot: AttendanceSlot } | null>(null);
  const [exporting, setExporting] = React.useState(false);
  const [announce, setAnnounce] = React.useState("");
  const origin = React.useRef<HTMLElement | null>(null);
  const day = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(session.date));
  const time = (iso: string) => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

  const setMark = (p: AttendanceParticipant, s: AttendanceSlot, mark: AttendanceMark | undefined, message: string) => {
    onMarksChange({ ...marks, [markKey(p.id, s.id)]: mark });
    setAnnounce(message);
  };

  const exportPdf = async () => {
    setExporting(true);
    try {
      const bytes = await attendancePdf(session, slots, participants, marks, locale);
      downloadPdf(bytes, `emargement-${session.date.slice(0, 10)}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  const cell = (p: AttendanceParticipant, s: AttendanceSlot) => (
    <SlotCell
      key={s.id}
      participant={p}
      slot={s}
      mark={marks[markKey(p.id, s.id)]}
      open={isSlotOpen(s)}
      time={time}
      onSign={(el) => {
        origin.current = el;
        setSigning({ participant: p, slot: s });
      }}
      onAbsent={() => setMark(p, s, { absent: true }, `${p.name} : absent, ${s.label.toLowerCase()}.`)}
      onClear={() => setMark(p, s, undefined, `${p.name} : ${s.label.toLowerCase()} remis en attente.`)}
    />
  );

  return (
    <section data-slot="attendance-sheet" aria-labelledby="attendance-title" className={cn("grid gap-3", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-surface-1 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Feuille d&apos;émargement{session.reference ? ` · ${session.reference}` : ""}</p>
          {/* A paragraph, not a heading: the sheet sits under any heading level; the section takes its name from it. */}
          <p id="attendance-title" className="mt-1 text-[18px] leading-snug font-semibold tracking-[-0.015em]">
            {session.title}
          </p>
          <p className="mt-0.5 text-[13px] text-muted-foreground first-letter:uppercase">
            {[day, session.location, session.trainer && `avec ${session.trainer}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {actions}
          <Button variant="soft" size="sm" onClick={exportPdf} loading={exporting} data-testid="attendance-export">
            <SignIcon name="download" />
            Exporter en PDF
          </Button>
        </div>
      </header>

      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(slots.length, 4)}, minmax(0, 1fr))` }}>
        {slots.map((s) => (
          <SlotSummary key={s.id} slot={s} {...slotTotals(s.id, participants, marks)} />
        ))}
      </div>

      {/* Wide: a table. Narrow: one card per participant. */}
      <div className="overflow-hidden rounded-xl bg-surface-1 max-md:hidden">
        <table className="w-full border-separate border-spacing-0 text-left">
          <caption className="sr-only">Signatures par participant et par créneau</caption>
          <thead>
            <tr>
              <th scope="col" className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-[0.05em] text-muted-foreground uppercase">
                Participant
              </th>
              {slots.map((s) => (
                <th key={s.id} scope="col" className="px-3 pt-3 pb-2 text-[11px] font-semibold tracking-[0.05em] text-muted-foreground uppercase">
                  {s.label}{" "}
                  <span className="font-mono font-normal tracking-normal normal-case tabular-nums">
                    {s.start}–{s.end}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {participants.map((p) => (
              <tr key={p.id} className="group/row">
                <th scope="row" className="border-t border-(--row-line) px-4 py-2 font-normal [--row-line:color-mix(in_srgb,var(--foreground)_6%,transparent)]">
                  <Person p={p} />
                </th>
                {slots.map((s) => (
                  <td key={s.id} className="border-t border-(--row-line) px-3 py-2 align-middle [--row-line:color-mix(in_srgb,var(--foreground)_6%,transparent)]">
                    {cell(p, s)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-2 md:hidden" aria-label="Participants">
        {participants.map((p) => (
          <li key={p.id} className="grid gap-2 rounded-xl bg-surface-1 p-3">
            <Person p={p} />
            <div className="grid gap-1.5">
              {slots.map((s) => (
                <div key={s.id} className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2">
                  <span className="text-[12px] text-muted-foreground">
                    {s.label}
                    <span className="block font-mono text-[10.5px] tabular-nums">
                      {s.start}–{s.end}
                    </span>
                  </span>
                  {cell(p, s)}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>

      <SignatureDialog
        open={signing !== null}
        onOpenChange={(o) => !o && setSigning(null)}
        originRef={origin}
        modes={["draw", "type"]}
        defaultName={signing?.participant.name}
        fonts={fonts}
        title={signing ? `${signing.participant.name} · ${signing.slot.label}` : "Émargement"}
        description={signing ? `Signez pour le créneau ${signing.slot.start}–${signing.slot.end}.` : undefined}
        onAdopt={(v) => {
          if (!signing) return;
          setMark(signing.participant, signing.slot, { signature: v, at: now().toISOString() }, `${signing.participant.name} a signé, ${signing.slot.label.toLowerCase()}.`);
        }}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}

function Person({ p }: { p: AttendanceParticipant }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-3 text-[11px] font-semibold">{initialsOf(p.name)}</span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-medium">{p.name}</p>
        {(p.organisation || p.email) && <p className="truncate text-[12px] text-muted-foreground">{p.organisation ?? p.email}</p>}
      </div>
    </div>
  );
}

function SlotSummary({ slot, present, absent, total }: { slot: AttendanceSlot; present: number; absent: number; waiting: number; total: number }) {
  const reduce = useReducedMotion();
  const done = total > 0 && present + absent === total;
  return (
    <div className="grid gap-2 rounded-xl bg-surface-1 px-4 py-3" data-testid={`slot-summary-${slot.id}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium">
          {slot.label} <span className="font-mono text-[11px] font-normal text-muted-foreground tabular-nums">{slot.start}–{slot.end}</span>
        </span>
        {done && <SignRosette size={16} animate={!reduce} label="Créneau complet" />}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[22px] leading-none font-semibold tracking-[-0.02em] tabular-nums">{present}</span>
        <span className="text-[12px] text-muted-foreground">
          / {total} présent{total > 1 ? "s" : ""}
          {absent > 0 && ` · ${absent} absent${absent > 1 ? "s" : ""}`}
        </span>
      </div>
      <div className="flex h-1 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
        <motion.span className="h-full bg-primary" initial={false} animate={{ width: `${total ? (present / total) * 100 : 0}%` }} transition={{ duration: reduce ? 0 : 0.4 }} />
        <motion.span className="h-full bg-[color-mix(in_srgb,var(--destructive)_55%,transparent)]" initial={false} animate={{ width: `${total ? (absent / total) * 100 : 0}%` }} transition={{ duration: reduce ? 0 : 0.4 }} />
      </div>
    </div>
  );
}

type SlotCellProps = {
  participant: AttendanceParticipant;
  slot: AttendanceSlot;
  mark: AttendanceMark | undefined;
  open: boolean;
  time: (iso: string) => string;
  onSign: (el: HTMLElement) => void;
  onAbsent: () => void;
  onClear: () => void;
};

function SlotCell({ participant, slot, mark, open, time, onSign, onAbsent, onClear }: SlotCellProps) {
  const reduce = useReducedMotion();
  if (isSigned(mark)) {
    return (
      <div className="flex items-center gap-2" data-testid="attendance-cell" data-state="signed">
        <motion.span
          className="grid h-10 w-28 place-items-center overflow-hidden rounded-md px-2"
          style={{ background: PAPER }}
          initial={reduce ? false : { opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
        >
          <SignatureImage value={mark.signature} alt={`Signature de ${participant.name}, ${slot.label}`} className="h-8 w-auto max-w-full" />
        </motion.span>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{time(mark.at)}</span>
      </div>
    );
  }
  if (isAbsent(mark)) {
    return (
      <div className="flex items-center gap-2" data-testid="attendance-cell" data-state="absent">
        <span className="inline-flex h-7 items-center rounded-md bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] px-2 text-[12px] font-medium text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]">Absent</span>
        <button type="button" onClick={onClear} className="text-[12px] text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring">
          Annuler
        </button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1" data-testid="attendance-cell" data-state="waiting">
      <button
        type="button"
        disabled={!open}
        onClick={(e) => onSign(e.currentTarget)}
        aria-label={`Faire signer ${participant.name}, ${slot.label}`}
        className="inline-flex h-10 w-28 items-center justify-center gap-1.5 rounded-md bg-surface-2 text-[12.5px] font-medium text-foreground transition-colors outline-none hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
      >
        <SignIcon name="pen" className="size-3.5" />
        {open ? "Signer" : "Fermé"}
      </button>
      <button
        type="button"
        onClick={onAbsent}
        aria-label={`Marquer ${participant.name} absent, ${slot.label}`}
        title="Marquer absent"
        className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SignIcon name="ban" className="size-3.5" />
      </button>
    </div>
  );
}

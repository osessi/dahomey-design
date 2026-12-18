"use client";

import * as React from "react";
import { AttendanceSheet, type AttendanceMark, type AttendanceParticipant, type AttendanceSlot } from "@/components/dahomey/sign/attendance-sheet";
import { markKey } from "@/components/dahomey/sign/attendance-pdf";
import { QrCard } from "@/components/dahomey/sign/qr-card";
import { INKS } from "@/components/dahomey/sign/sign-core";
import { exportTyped } from "@/components/dahomey/sign/signature-export";
import { resolveFont, SIGNATURE_FONTS } from "@/components/dahomey/sign/signature-pad";

const SLOTS: AttendanceSlot[] = [
  { id: "am", label: "Matin", start: "09:00", end: "12:30" },
  { id: "pm", label: "Après-midi", start: "14:00", end: "17:30" },
];

const PEOPLE: AttendanceParticipant[] = [
  { id: "p1", name: "Awa Dossou", organisation: "Atelier Lagune" },
  { id: "p2", name: "Koffi Mensah", organisation: "Studio Nord" },
  { id: "p3", name: "Inès Agbo", organisation: "Atelier Lagune" },
  { id: "p4", name: "Yao Kpodar", organisation: "Coopérative Sèmè" },
  { id: "p5", name: "Mariam Sanni", organisation: "Studio Nord" },
];

export default function AttendanceSheetDemo() {
  const [marks, setMarks] = React.useState<Record<string, AttendanceMark | undefined>>({ [markKey("p4", "am")]: { absent: true } });

  // Two people have already signed this morning (typed signatures, made on the spot).
  React.useEffect(() => {
    let alive = true;
    const font = resolveFont(SIGNATURE_FONTS[0].family);
    Promise.all([exportTyped("Awa Dossou", font, INKS.blue.color), exportTyped("Inès Agbo", font, INKS.black.color)]).then(([a, b]) => {
      if (!alive || !a || !b) return;
      setMarks((m) => ({ ...m, [markKey("p1", "am")]: { signature: a, at: "2026-12-03T08:52:00.000Z" }, [markKey("p3", "am")]: { signature: b, at: "2026-12-03T08:58:00.000Z" } }));
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <AttendanceSheet
      className="w-full"
      session={{ title: "Signature électronique et dématérialisation", date: "2026-12-03", location: "Cotonou, salle Ganvié", trainer: "Nadia Houénou", reference: "SES-2026-118" }}
      slots={SLOTS}
      participants={PEOPLE}
      marks={marks}
      onMarksChange={setMarks}
      actions={<QrHint />}
    />
  );
}

function QrHint() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="h-8 rounded-md bg-surface-2 px-3 text-[13px] font-medium hover:bg-surface-3">
        QR d&apos;émargement
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-[280px]">
          <QrCard value="https://design.dahomey.dev/signature?code=EMG-7K4Q" title="Émargement · Matin" code="EMG-7K4Q" className="bg-surface-2" />
        </div>
      )}
    </div>
  );
}

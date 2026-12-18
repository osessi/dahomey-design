"use client";

/**
 * Class roster demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ClassRoster } from "@/registry/dahomey/knowns/blocks/education/class-roster";

const now = Date.now();
const STUDENTS = [
  { id: "s1", name: "Koffi Mensah", email: "koffi@ecole.example", lastActiveMs: now - 5 * 60_000, average: 86 },
  { id: "s2", name: "Aïcha Bello", email: "aicha@ecole.example", lastActiveMs: now - 3_600_000, average: 92 },
  { id: "s3", name: "Yao Adjovi", email: "yao@ecole.example", lastActiveMs: now - 2 * 86_400_000, average: 64 },
  { id: "s4", name: "Fatou Diallo", email: "fatou@ecole.example", lastActiveMs: now - 20 * 60_000, average: 78 },
  { id: "s5", name: "Jules Agbo", email: "jules@ecole.example", average: 55 },
];

type Status = "present" | "late" | "absent" | "excused";

export default function Demo() {
  const [attendance, setAttendance] = useState<Record<string, Status>>({ s1: "present", s2: "present", s3: "late", s4: "absent" });
  return (
    <div className="w-[860px]">
      <ClassRoster
        now={now}
        students={STUDENTS}
        attendance={attendance}
        onAttendanceChange={(id, next) => setAttendance((a) => ({ ...a, [id]: next }))}
        onMarkAllPresent={() => setAttendance(Object.fromEntries(STUDENTS.map((s) => [s.id, "present" as Status])))}
        onSelectStudent={() => {}}
      />
    </div>
  );
}

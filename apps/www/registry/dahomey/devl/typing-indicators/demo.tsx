"use client";

/**
 * Typing Indicators, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import {
  ComposingIndicator,
  type Typer,
  TypingCrowd,
  TypingDots,
  TypingName,
} from "./typing-indicators";

const team: Record<string, Typer> = {
  sam: { id: "sam", name: "Sam Okafor", initials: "SO", avatarClassName: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" },
  ana: { id: "ana", name: "Ana Ruiz", initials: "AR", avatarClassName: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]" },
  leo: { id: "leo", name: "Leo Brandt", initials: "LB", avatarClassName: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" },
  kai: { id: "kai", name: "Kai Moreno", initials: "KM", avatarClassName: "bg-brand-3/15 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]" },
  ivy: { id: "ivy", name: "Ivy Chen", initials: "IC", avatarClassName: "bg-brand-2/15 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]" },
};

const script = [["sam", "ana"], ["sam", "ana", "leo"], ["sam", "ana", "leo", "kai", "ivy"], ["ana", "leo", "kai"], ["leo"], ["leo", "sam"]];

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-16 items-center gap-4 px-4 py-3">
      <span className="w-16 shrink-0 text-muted-foreground text-xs">{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export default function TypingIndicatorsDemo() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % script.length), 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full max-w-[400px] divide-y rounded-xl bg-card">
      <Row label="Bubble">
        <TypingDots label="Sam is typing" />
      </Row>
      <Row label="Named">
        <TypingName person={team.ana} />
      </Row>
      <Row label="Group">
        <TypingCrowd people={script[step].map((id) => team[id])} />
      </Row>
      <Row label="Assistant">
        <ComposingIndicator />
      </Row>
    </div>
  );
}

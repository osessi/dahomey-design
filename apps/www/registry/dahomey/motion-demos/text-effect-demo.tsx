"use client";

import * as React from "react";
import { TextEffect, type TextEffectPer, type TextEffectPreset } from "@/components/dahomey/motion/text-effect";

const PRESETS: TextEffectPreset[] = ["rise", "blur", "fade", "slide", "scale"];
const PER: { value: TextEffectPer; label: string }[] = [
  { value: "word", label: "Mot" },
  { value: "char", label: "Lettre" },
  { value: "line", label: "Ligne" },
];

export default function TextEffectDemo() {
  const [preset, setPreset] = React.useState<TextEffectPreset>("rise");
  const [per, setPer] = React.useState<TextEffectPer>("word");
  const key = `${preset}-${per}`;
  return (
    <div className="grid w-full max-w-[460px] gap-6">
      <TextEffect key={key} per={per} preset={preset} as="p" className="min-h-[2.5em] text-[22px] leading-tight font-semibold tracking-[-0.03em]">
        {per === "line" ? "Le mouvement guide le regard,\nil ne le distrait pas." : "Le mouvement guide le regard, il ne le distrait pas."}
      </TextEffect>
      <div className="flex flex-wrap gap-2">
        <Choice label="Style" options={PRESETS.map((p) => ({ value: p, label: p }))} value={preset} onChange={setPreset} />
        <Choice label="Découpe" options={PER} value={per} onChange={setPer} />
      </div>
    </div>
  );
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex gap-0.5 rounded-md bg-muted p-[3px]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className="h-6 rounded-[5px] px-2 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-background aria-pressed:text-foreground"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

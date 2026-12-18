"use client";

import { useState } from "react";

import {
  EYES,
  ORB_STATES,
  Orb,
  OrbActing,
  OrbConfirming,
  OrbConsulting,
  OrbListening,
  OrbSleeping,
  OrbSpeaking,
  OrbThinking,
  PALETTES,
  PALETTE_NAMES,
  REST_MODES,
  type EyeStyle,
  type OrbPalette,
  type OrbState,
  type RestMode,
} from "@/registry/dahomey/ui/orb";

const PER_STATE = [
  ["sleeping", OrbSleeping],
  ["listening", OrbListening],
  ["thinking", OrbThinking],
  ["consulting", OrbConsulting],
  ["acting", OrbActing],
  ["confirming", OrbConfirming],
  ["speaking", OrbSpeaking],
] as const;
const LIGHT_STATES: readonly OrbState[] = ["sleeping", "thinking", "speaking"];

const STATE_LABELS: Record<OrbState, string> = {
  sleeping: "Au repos",
  listening: "Écoute",
  thinking: "Réfléchit",
  consulting: "Consulte",
  acting: "Agit",
  confirming: "Confirme",
  speaking: "Parle",
};
const EYE_LABELS: Record<EyeStyle, string> = { almond: "Amandes", soft: "Douces", pills: "Pilules" };
const REST_LABELS: Record<RestMode, string> = { breathe: "Respire", still: "Immobile" };
const PALETTE_LABELS: Record<string, string> = {
  theme: "Thème",
  indigo: "Indigo",
  violet: "Violet",
  blue: "Bleu",
  laterite: "Latérite",
  kente: "Kente",
  ouidah: "Ouidah",
  custom: "Personnalisée",
};
type PaletteChoice = "theme" | (typeof PALETTE_NAMES)[number] | "custom";
const PALETTE_CHOICES: readonly PaletteChoice[] = ["theme", ...PALETTE_NAMES, "custom"];

/** Segmented buttons (a radio group) styled from the theme tokens. */
function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  names,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  names: Record<string, string>;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex flex-wrap justify-center gap-0.5 rounded-lg bg-surface-1 p-0.5"
      >
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={o === value}
            onClick={() => onChange(o)}
            className={
              "rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring " +
              (o === value
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-surface-2")
            }
          >
            {names[o] ?? o}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Development page: every look of the orb, with the controls to try them on a large one. */
export default function OrbDevPage() {
  const [state, setState] = useState<OrbState>("listening");
  const [eyes, setEyes] = useState<EyeStyle>("soft");
  const [rest, setRest] = useState<RestMode>("breathe");
  const [choice, setChoice] = useState<PaletteChoice>("theme");
  const [custom, setCustom] = useState<[string, string]>(["#5b5bd6", "#e0662f"]);
  const [drift, setDrift] = useState(false);
  const [clicks, setClicks] = useState(0);
  const palette: OrbPalette = choice === "custom" ? custom : choice;
  const looks = { eyes, rest, palette, drift };

  return (
    <main className="flex min-h-screen flex-col items-center gap-10 bg-background px-6 py-10 font-sans text-foreground">
      <h1 className="text-xl font-medium">Orbe Ifa</h1>

      <section aria-label="Comparaison" className="flex flex-wrap justify-center gap-10">
        {(
          [
            ["theme", "Thème"],
            ["indigo", "Indigo Ifa"],
          ] as const
        ).map(([p, name]) => (
          <figure key={p} className="flex flex-col items-center gap-3">
            <Orb
              state={state}
              eyes={eyes}
              rest={rest}
              palette={p}
              size={320}
              label={`Orbe Ifa, ${name}`}
              data-testid={`orb-compare-${p}`}
            />
            <figcaption className="text-sm text-muted-foreground">{name}</figcaption>
          </figure>
        ))}
      </section>

      <section aria-label="Réglages" className="flex max-w-4xl flex-col items-center gap-4">
        <Segmented label="État" options={ORB_STATES} value={state} onChange={setState} names={STATE_LABELS} />
        <div className="flex flex-wrap justify-center gap-6">
          <Segmented label="Yeux" options={EYES} value={eyes} onChange={setEyes} names={EYE_LABELS} />
          <Segmented label="Au repos" options={REST_MODES} value={rest} onChange={setRest} names={REST_LABELS} />
          <Segmented
            label="Dérive des couleurs"
            options={["off", "on"] as const}
            value={drift ? "on" : "off"}
            onChange={(v) => setDrift(v === "on")}
            names={{ off: "Non", on: "Oui" }}
          />
        </div>
        <Segmented
          label="Palette"
          options={PALETTE_CHOICES}
          value={choice}
          onChange={setChoice}
          names={PALETTE_LABELS}
        />
        {choice === "custom" ? (
          <div className="flex items-center gap-4 text-sm">
            {(["Encre 1", "Encre 2"] as const).map((name, i) => (
              <label key={name} className="flex items-center gap-2">
                {name}
                <input
                  type="color"
                  value={custom[i]}
                  onChange={(e) =>
                    setCustom((c) => (i === 0 ? [e.target.value, c[1]] : [c[0], e.target.value]))
                  }
                  className="h-8 w-10 cursor-pointer rounded-md border-0 bg-surface-1 p-0.5"
                />
                <code className="font-mono text-xs text-muted-foreground">{custom[i]}</code>
              </label>
            ))}
          </div>
        ) : choice !== "theme" ? (
          <p className="font-mono text-xs text-muted-foreground">{PALETTES[choice].join("  ")}</p>
        ) : null}
        {drift ? (
          <p className="text-xs text-muted-foreground">
            La dérive passe d’indigo à violet puis à bleu (30 s) et remplace la palette.
          </p>
        ) : null}
      </section>

      <section aria-label="Grande orbe" className="flex flex-col items-center gap-4">
        <Orb
          state={state}
          {...looks}
          size={420}
          label={`Orbe Ifa, ${STATE_LABELS[state]}`}
          onClick={() => setClicks((n) => n + 1)}
          data-testid="orb-large"
        />
        <p className="text-xs text-muted-foreground">
          Bougez le pointeur n’importe où : les yeux le suivent. Clics : {clicks}
        </p>
      </section>

      <section
        aria-label="États sur fond sombre"
        className="flex flex-wrap justify-center gap-6 rounded-xl px-6 py-4"
        style={{ background: "#0d0e0b", color: "#f5f6f0" }}
      >
        {PER_STATE.map(([name, Component]) => (
          <figure key={name} className="flex flex-col items-center gap-2">
            <Component size={96} {...looks} />
            <figcaption className="text-xs" style={{ color: "#9da095" }}>
              {STATE_LABELS[name]}
            </figcaption>
          </figure>
        ))}
      </section>

      <section
        aria-label="États sur fond clair"
        className="flex flex-wrap justify-center gap-6 rounded-xl px-6 py-4"
        style={{ background: "#f8f8f5", color: "#171714" }}
      >
        {/* Three states only: browsers keep about 16 live WebGL contexts, this page uses 13. */}
        {PER_STATE.filter(([name]) => LIGHT_STATES.includes(name)).map(([name, Component]) => (
          <Component key={name} size={96} {...looks} />
        ))}
      </section>
    </main>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Segmented } from "@/components/home/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { SCALES, STEPS, oklchToHex, pairs, scaleCss, scaleInstall, type Scale, type ScaleMode } from "@/lib/colors/scales";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { usePreviewOptions, type PreviewMode } from "./theme-gallery";
import "./themes.css";

/** A hairline that keeps the palest steps visible on a surface of the same lightness. */
const EDGE = "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)]";

/** The colour scales: every step of every scale, one to pick, its pairs and what to copy. */
export function ColorScales() {
  const t = useTranslations("themesPage");
  const previewOptions = usePreviewOptions();
  const { mode: siteMode } = useTheme();
  const [preview, setPreview] = useState<PreviewMode>("site");
  const mode: ScaleMode = preview === "site" ? siteMode : preview;
  const [selected, setSelected] = useState("blue");
  const scale = SCALES.find((s) => s.slug === selected) ?? SCALES[0];
  // Shown in the scales' own mode: a dark preview gets a dark ground, a light one a light ground.
  const ground = mode === "dark" ? "#0d0e0b" : "#f8f8f5";

  return (
    <div className="dh-wide not-prose my-6 grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-1 px-3.5 py-2.5">
        <p className="text-[13px] text-muted-foreground">
          {t.rich("scalesCount", { count: SCALES.length, b: (chunks) => <b className="font-medium text-foreground">{chunks}</b> })}
        </p>
        <Segmented label={t("scalesMode")} className="ms-auto max-sm:ms-0" value={preview} onChange={setPreview} options={previewOptions} />
      </div>

      <div className="grid gap-1 rounded-xl p-2" style={{ background: ground }} data-testid="color-scales">
        <div aria-hidden="true" className="hidden grid-cols-[5rem_repeat(12,minmax(0,1fr))] gap-1.5 px-2 pb-1 sm:grid">
          <span />
          {STEPS.map((_, i) => (
            <span key={i} className={cn("text-center font-mono text-[10px]", mode === "dark" ? "text-[#9da095]" : "text-[#5f6058]")}>
              {i + 1}
            </span>
          ))}
        </div>
        <div role="list" aria-label="Échelles" className="grid gap-0.5">
          {SCALES.map((s, i) => (
            <div role="listitem" key={s.slug} className={cn(i > 0 && s.kind !== SCALES[i - 1].kind && "mt-2")}>
              <button
                type="button"
                aria-pressed={s.slug === scale.slug}
                aria-label={s.name}
                title={s.use}
                onClick={() => setSelected(s.slug)}
                data-testid={`scale-${s.slug}`}
                className={cn(
                  "grid w-full cursor-pointer grid-cols-12 gap-1 rounded-lg p-2 text-start outline-2 -outline-offset-1 transition-[outline-color] duration-200 focus-visible:outline-ring sm:grid-cols-[5rem_repeat(12,minmax(0,1fr))] sm:items-center sm:gap-1.5 sm:py-1.5",
                  s.slug === scale.slug ? "outline-[var(--primary)]" : "outline-transparent",
                )}
              >
                <span className={cn("col-span-12 mb-1 truncate text-[13px] font-medium sm:col-span-1 sm:mb-0", mode === "dark" ? "text-[#f5f6f0]" : "text-[#171714]")}>{s.name}</span>
                {s[mode].map((v, step) => (
                  <span key={step} className={cn("h-6 rounded-[5px] sm:h-8", EDGE)} style={{ background: v }} />
                ))}
              </button>
            </div>
          ))}
        </div>
      </div>

      <ScaleDetail scale={scale} mode={mode} ground={ground} />
    </div>
  );
}

function ScaleDetail({ scale, mode, ground }: { scale: Scale; mode: ScaleMode; ground: string }) {
  const t = useTranslations("themesPage");
  const ink = mode === "dark" ? "#f5f6f0" : "#171714";
  const muted = mode === "dark" ? "#9da095" : "#5f6058";
  return (
    <section aria-label={t("scale", { name: scale.name })} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 rounded-2xl bg-surface-1 p-2" data-testid="scale-detail">
      <div className="flex flex-wrap items-start gap-3 px-1.5 pt-1.5">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold tracking-[-0.01em]" style={{ margin: 0 }}>{scale.name}</h3>
          <p className="text-[13px] text-muted-foreground">{scale.use}</p>
        </div>
        <CopyButton text={() => scaleCss(scale)} label={t("copyScaleCss", { name: scale.name })} caption={t("copyCss")} />
      </div>

      <div role="list" aria-label="Étapes" className="grid grid-cols-2 gap-1.5 rounded-xl p-2 min-[560px]:grid-cols-4 lg:grid-cols-6" style={{ background: ground }}>
        {scale[mode].map((value, i) => (
          <StepChip key={i} step={i + 1} value={value} ink={ink} muted={muted} />
        ))}
      </div>

      <ul role="list" aria-label="Contrastes" className="grid gap-2 sm:grid-cols-3">
        {pairs(scale, mode).map((p) => {
          const surface = scale[mode][p.surface - 1];
          const text = scale[mode][p.text - 1];
          return (
            <li key={p.label} className="overflow-hidden rounded-xl bg-surface-2">
              <div className="flex items-end justify-between gap-2 px-3.5 py-3" style={{ background: surface, color: text }}>
                <span className="text-2xl font-semibold tracking-[-0.02em]">Aa</span>
                <span className="rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums ring-1 ring-current/30">
                  {(Math.floor(p.ratio * 10) / 10).toLocaleString("fr-FR")} · {p.grade}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 px-3.5 py-2 text-[13px]">
                <span className="font-medium">{p.label}</span>
                <span className="font-mono text-[11px] text-[var(--faint)]">
                  {p.text} sur {p.surface}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-1 rounded-lg bg-surface-2 py-1 pr-1 pl-3">
        <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground" data-testid="scale-install">
          {scaleInstall("pnpm", scale)}
        </code>
        <CopyButton text={() => scaleInstall("pnpm", scale)} label={`Copier la commande d'installation de l'échelle ${scale.name}`} compact className="h-7" />
      </div>
    </section>
  );
}

/** One step: its swatch, number, role and value; a click copies the value. */
function StepChip({ step, value, ink, muted }: { step: number; value: string; ink: string; muted: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard refused: the value stays readable.
    }
  }
  return (
    <div role="listitem">
      <button
        type="button"
        onClick={copy}
        title={`${value} · ${oklchToHex(value)}`}
        className="grid w-full cursor-pointer gap-1.5 rounded-lg p-1.5 text-left transition-colors hover:bg-[color-mix(in_oklab,currentColor_6%,transparent)] focus-visible:outline-2 focus-visible:outline-ring"
        style={{ color: ink }}
      >
        <span className={cn("h-10 rounded-md", EDGE)} style={{ background: value }} />
        <span className="flex items-center justify-between gap-1 text-[11px] font-medium">
          <span>
            {step} · {STEPS[step - 1]}
          </span>
          {copied && <VerifiedBadge size={11} />}
        </span>
        <span className="truncate font-mono text-[10px]" style={{ color: muted }}>
          {copied ? "Copié" : value.replace(/^oklch\((.*)\)$/, "$1")}
        </span>
        <span className="sr-only">Copier</span>
      </button>
    </div>
  );
}

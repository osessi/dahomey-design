"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type ReactNode } from "react";
import { CopyButton } from "@/components/site/copy-button";
import { primaryContrast, themeCss, themeInstallCommand, type ThemeSource } from "@/lib/theme/export";
import { onColor } from "@/lib/theme/contrast";
import { cn } from "@/lib/utils";
import { ByMode, modeBg } from "./by-mode";

function ContrastText({ primary }: { primary: string }) {
  const t = useTranslations("themesPage");
  const { shown, level } = primaryContrast(primary);
  const levelLabel = level === "AA grand texte" ? t("aaLarge") : level === "Insuffisant" ? t("insufficient") : level;
  return (
    <>
      <b className="font-mono font-medium text-foreground tabular-nums">{shown}</b>{" "}
      <span className={cn("font-semibold", level === "Insuffisant" ? "text-destructive" : "text-foreground")}>{levelLabel}</span>
    </>
  );
}

/** The text-on-primary contrast, computed from the colour, with its WCAG level, in the site's mode. */
export function ContrastChip({ light, dark, className }: { light: string; dark: string; className?: string }) {
  const t = useTranslations("themesPage");
  return (
    <span
      className={cn("inline-flex items-center gap-2 text-[11.5px] text-muted-foreground", className)}
      title={t("contrastTitle")}
    >
      <span
        aria-hidden="true"
        className="dh-mode-bg grid h-5 w-7 place-items-center rounded-[5px] text-[11px] font-semibold"
        style={modeBg(light, dark, { light: onColor(light), dark: onColor(dark) })}
      >
        Aa
      </span>
      <span>
        <span className="sr-only">{t("contrastSr")}</span>
        {light === dark ? (
          <ContrastText primary={light} />
        ) : (
          <ByMode light={<ContrastText primary={light} />} dark={<ContrastText primary={dark} />} />
        )}
      </span>
    </span>
  );
}

/** The theme's CSS variables and install command, folded until asked for; `lead` sits left of the toggle. */
export function ThemeExport({ source, name, lead }: { source: ThemeSource; name: string; lead?: ReactNode }) {
  const t = useTranslations("themesPage");
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const css = themeCss(source);
  const command = themeInstallCommand(source);
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2 px-0.5">
        {lead}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={t("exportName", { name })}
          onClick={() => setOpen((o) => !o)}
          className="ms-auto inline-flex h-6 cursor-pointer items-center gap-1 rounded-sm px-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors select-none hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-expanded:text-foreground"
        >
          {t("export")}
          <svg aria-hidden="true" viewBox="0 0 16 16" className={cn("size-3 transition-transform motion-reduce:transition-none", open && "rotate-180")}>
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div id={panelId} hidden={!open} className="grid gap-2">
        {open && (
          <>
            <div className="rounded-lg bg-surface-2">
              <div className="flex items-center gap-2 py-1 pe-1 ps-3">
                <span className="font-mono text-[11px] text-[var(--faint)]">globals.css</span>
                <CopyButton text={css} label={t("copyCssOf", { name })} caption={t("copyCss")} className="ms-auto h-7" />
              </div>
              <pre tabIndex={0} className="mx-1 mb-1 max-h-48 overflow-auto rounded-md bg-surface-3 px-3 py-2 font-mono text-[11px] leading-[1.6]">{css}</pre>
            </div>
            <div className="rounded-lg bg-surface-2">
              <div className="flex items-center gap-2 py-1 pe-1 ps-3">
                <span className="font-mono text-[11px] text-[var(--faint)]">Terminal</span>
                <CopyButton text={command} label={t("copyInstallOf", { name })} className="ms-auto h-7" />
              </div>
              <pre className="mx-1 mb-1 rounded-md bg-surface-3 px-3 py-2 font-mono text-[11px] leading-[1.6] break-all whitespace-pre-wrap">
                {command}
              </pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

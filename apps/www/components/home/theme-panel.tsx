"use client";

import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { onColor } from "@/lib/theme/contrast";
import { PRESET_IDS, PRESETS } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { Frame } from "@/components/chrome/parts";
import { Segmented } from "./segmented";
import { useModeOptions, useThemeActions } from "./theme-actions";

/* ---------- Themes: a control panel of every preset ---------- */

export function ThemePanel() {
  const t = useTranslations("home.themePanel");
  const modeOptions = useModeOptions();
  const { mode, preset, custom, pickPreset, pickMode, setCustom } = useThemeActions();
  const { mode: m } = useTheme();
  const active = custom ?? PRESETS[preset][m];
  return (
    <Frame innerClassName="bg-surface-1">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--tk-line)] px-5 py-3.5 sm:px-6">
        <span className="flex items-center gap-3">
          <span className="text-[15px] font-medium text-foreground">{t("theme")}</span>
          <span className="font-mono text-[11.5px] tracking-[0.06em] text-muted-foreground uppercase">
            {custom ? t("custom") : `${PRESETS[preset].label} · ${mode === "dark" ? t("dark") : t("light")}`}
          </span>
        </span>
        <Segmented label={t("mode")} value={mode} onChange={pickMode} options={modeOptions} />
      </div>
      <div className="grid grid-cols-2 gap-px bg-[var(--tk-line)] sm:grid-cols-3 lg:grid-cols-5" role="group" aria-label={t("themes")}>
        {PRESET_IDS.map((id) => {
          const p = PRESETS[id][mode];
          const on = !custom && preset === id;
          const vars = { "--primary": p.primary, "--primary-foreground": onColor(p.primary), "--brand-2": p.brand2, "--brand-3": p.brand3 } as CSSProperties;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={(e) => pickPreset(id, e)}
              style={vars}
              className="group relative flex cursor-pointer flex-col gap-3 bg-surface-1 p-4 text-start outline-none transition-colors hover:bg-surface-2 focus-visible:bg-surface-2"
            >
              <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[2px] origin-left bg-primary transition-transform duration-500", on ? "scale-x-100" : "scale-x-0")} />
              <span aria-hidden="true" className="flex h-9 gap-1">
                <i className="flex-[2.2] rounded-[5px]" style={{ background: p.primary }} />
                <i className="flex-1 rounded-[5px]" style={{ background: p.brand2 }} />
                <i className="flex-1 rounded-[5px]" style={{ background: p.brand3 }} />
              </span>
              <span className="flex items-end justify-between gap-2">
                <span className="min-w-0">
                  <b className="block text-[14px] font-medium text-foreground">{PRESETS[id].label}</b>
                  <span className="block font-mono text-[10.5px] text-muted-foreground uppercase">{p.primary}</span>
                </span>
                {on ? (
                  <span className="flex items-center gap-1 font-mono text-[10.5px] tracking-[0.06em] text-(--dd-ink) uppercase">
                    <VerifiedBadge size={14} />
                    {t("active")}
                  </span>
                ) : (
                  <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase opacity-0 transition-opacity group-hover:opacity-100">{t("choose")}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[var(--tk-line)] px-5 py-3.5 sm:px-6">
        <span className="text-[13.5px] text-foreground/75">
          {t.rich("count", { count: PRESET_IDS.length, b: (chunks) => <b className="font-medium text-foreground">{chunks}</b> })}
          {custom && (
            <>
              {" "}
              <button type="button" onClick={() => setCustom(null)} className="dd-btn ms-1 inline-flex h-8 cursor-pointer items-center px-3 text-[12.5px] font-medium">
                {t("back")}
              </button>
            </>
          )}
        </span>
        <span key={active.primary} className="dd-flash flex flex-wrap items-center gap-4 font-mono text-[11.5px] text-muted-foreground">
          {(
            [
              ["--primary", active.primary],
              ["--brand-2", active.brand2],
              ["--brand-3", active.brand3],
            ] as const
          ).map(([k, v]) => (
            <span key={k} className="flex items-center gap-1.5">
              <i className="size-2.5 rounded-[2px]" style={{ background: v }} aria-hidden="true" />
              {k} <span className="text-foreground uppercase">{v}</span>
            </span>
          ))}
        </span>
      </div>
    </Frame>
  );
}


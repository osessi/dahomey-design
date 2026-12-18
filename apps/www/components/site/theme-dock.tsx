"use client";

import { useTranslations } from "next-intl";
import { useCallback, useId, useRef, useState } from "react";
import { PRESETS, PRESET_IDS, type Mode, type PresetId } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { Segmented } from "@/components/home/segmented";
import { Icon } from "./icons";
import { VerifiedBadge } from "./verified-badge";
import { useDismiss } from "./use-dismiss";

/** The four validated themes get a dot; the six others live in the "+" popover. */
export const DOCK_PRESETS: PresetId[] = ["laterite", "kente", "ouidah", "encre"];
const MORE_PRESETS = PRESET_IDS.filter((id) => !DOCK_PRESETS.includes(id));

const MODES: { id: Mode; icon: "moon" | "sun" }[] = [
  { id: "dark", icon: "moon" },
  { id: "light", icon: "sun" },
];

/** Light/dark switch and theme dots, at the foot of the sidebar. */
export function ThemeDock() {
  const t = useTranslations("themeDock");
  const { mode, preset, custom, setMode, setPreset } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const active = custom ? null : preset;
  const moreActive = active !== null && MORE_PRESETS.includes(active);

  return (
    <div className="flex items-center gap-1.5 px-1 py-0.5">
      <Segmented
        label={t("mode")}
        radio
        value={mode}
        onChange={(m) => setMode(m)}
        options={MODES.map((m) => ({ value: m.id, label: <Icon name={m.icon} />, ariaLabel: t(m.id), title: t(m.id) }))}
        className="[&>button]:w-7 [&>button]:flex-none [&>button]:px-0"
      />

      <div ref={ref} className="relative ms-auto flex items-center gap-1.5">
        <div role="radiogroup" aria-label={t("theme")} className="flex items-center gap-1.5">
          {DOCK_PRESETS.map((id) => (
            <Dot key={id} id={id} mode={mode} active={active === id} onPick={setPreset} />
          ))}
        </div>
        <button
          type="button"
          aria-label={t("more")}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          title={t("more")}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "relative grid size-[18px] place-items-center rounded-[5px] bg-surface-3 text-muted-foreground transition-colors hover:text-foreground",
            moreActive &&
              "after:absolute after:-inset-1 after:rounded-[7px] after:border-[1.5px] after:border-foreground after:content-['']",
          )}
          style={moreActive && active ? { background: PRESETS[active][mode].primary } : undefined}
        >
          {!moreActive && <Icon name="plus" className="size-3" />}
        </button>
        {open && (
          <div
            id={menuId}
            role="menu"
            aria-label={t("more")}
            className="absolute end-0 bottom-[calc(100%+10px)] z-20 grid w-48 gap-0.5 rounded-lg bg-surface-1 p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.28)] ring-1 ring-border"
          >
            {MORE_PRESETS.map((id) => {
              const selected = active === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    setPreset(id);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex h-8 items-center gap-2.5 rounded-md px-2 text-start transition-colors hover:bg-surface-2",
                    selected ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span className="size-3.5 rounded-[4px]" style={{ background: PRESETS[id][mode].primary }} />
                  <span className="flex-1">{PRESETS[id].label}</span>
                  {selected && <VerifiedBadge size={14} active />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function Dot({
  id,
  mode,
  active,
  onPick,
}: {
  id: PresetId;
  mode: Mode;
  active: boolean;
  onPick: (id: PresetId) => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={PRESETS[id].label}
      title={PRESETS[id].label}
      onClick={() => onPick(id)}
      className={cn(
        "relative size-[18px] rounded-[5px] ring-1 ring-border ring-inset transition-transform active:scale-90",
        active && "after:absolute after:-inset-1 after:rounded-[7px] after:border-[1.5px] after:border-foreground after:content-['']",
      )}
      style={{ background: PRESETS[id][mode].primary }}
    />
  );
}

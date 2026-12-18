"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { PRESETS } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";
import { Link } from "@/i18n/navigation";
import { addPrefix, PACKAGE_MANAGERS, SETUP_HREF, type PackageManager } from "@/lib/site/install";
import { CopyButton } from "@/components/site/copy-button";
import { Icon } from "./icons";
import { importLine, INSTALL_ITEMS, snippetText, type InstallWay } from "./install-snippets";
import { Segmented } from "./segmented";

const CODE = "relative m-2 mt-0 min-h-[232px] rounded-[11px] bg-surface-2 py-5 pe-28 ps-5.5 font-mono text-[13px] leading-[1.75] whitespace-pre-wrap transition-colors duration-400 max-sm:pt-13 max-sm:pe-4 max-sm:ps-4 max-sm:text-xs";

export function InstallWays() {
  const t = useTranslations("home.installWays");
  const mono = (chunks: React.ReactNode) => <span className="font-mono">{chunks}</span>;
  const WAYS: { id: InstallWay; title: string; text: React.ReactNode }[] = [
    { id: "cli", title: t("cli"), text: t.rich("cliText", { mono }) },
    { id: "code", title: t("code"), text: t("codeText") },
    { id: "ia", title: t("ai"), text: t("aiText") },
  ];
  const { mode, preset, custom } = useTheme();
  const palette = custom ?? PRESETS[preset][mode];
  const [way, setWay] = useState<InstallWay>("cli");
  const [pm, setPm] = useState<PackageManager>("pnpm");
  const [name, setName] = useState<string>("button");
  const item = INSTALL_ITEMS.find((i) => i.name === name) ?? INSTALL_ITEMS[0];
  const options = t(`options.${item.name}`);
  const promptVars = { component: item.component, name: item.name, options, primary: palette.primary, secondary: palette.brand2, tertiary: palette.brand3 };
  // The prompt is written in the reader's language; the command and the code are the same everywhere.
  const text =
    way === "ia"
      ? [
          t.markup("prompt.line1", { ...promptVars, pkg: (chunks) => chunks }),
          t("prompt.line2", promptVars),
          t.markup("prompt.line3", { ...promptVars, c1: (chunks) => chunks, c2: (chunks) => chunks, c3: (chunks) => chunks }),
          t("prompt.line4"),
        ].join("\n")
      : snippetText(way, item, pm, palette);
  const copy = <CopyButton text={text} className="absolute top-3 end-3 h-[30px]" />;
  const swatch = (hex: string) => (
    <>
      <span className="me-1 inline-block size-2.5 rounded-[3px] align-[-1px]" style={{ background: hex }} aria-hidden="true" />
      <span className="text-(--ink-3)">{hex}</span>
    </>
  );

  return (
    <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-start gap-7 max-md:grid-cols-1">
      <div className="grid gap-2" role="group" aria-label={t("ways")}>
        {WAYS.map((w, i) => {
          const on = w.id === way;
          return (
            <button
              key={w.id}
              type="button"
              aria-pressed={on}
              onClick={() => setWay(w.id)}
              className={cn(
                "flex cursor-pointer gap-3.5 rounded-xl bg-surface-1 p-3.5 text-start outline-none transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring",
                on && "dahomey-silver hover:bg-surface-1",
              )}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-[7px] bg-surface-3 font-mono text-xs text-muted-foreground transition-colors",
                  on && "bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] text-(--ink)",
                )}
              >
                {i + 1}
              </span>
              <span>
                <b className="block text-sm font-semibold">{w.title}</b>
                <span className="text-[13px] text-muted-foreground">{w.text}</span>
              </span>
            </button>
          );
        })}
      </div>

      <Tabs value={way} onValueChange={(v) => setWay(v as InstallWay)} className="gap-0 overflow-hidden rounded-2xl bg-surface-1 transition-colors duration-400">
        <div className="flex flex-wrap items-center gap-1 p-2">
          <TabsList className="dh-seg-tabs" aria-label={t("way")}>
            <TabsTrigger value="cli">
              <Icon name="term" className="size-3.5" />
              {t("cli")}
            </TabsTrigger>
            <TabsTrigger value="code">{t("code")}</TabsTrigger>
            <TabsTrigger value="ia">{t("ai")}</TabsTrigger>
          </TabsList>
          {way === "cli" && (
            <Segmented
              label={t("packageManager")}
              mono
              className="ms-auto"
              value={pm}
              onChange={setPm}
              options={PACKAGE_MANAGERS.map((p) => ({ value: p, label: p }))}
            />
          )}
        </div>
        <div className="flex flex-wrap gap-1.5 px-2 pb-2" role="group" aria-label={t("item")}>
          {INSTALL_ITEMS.map((i) => (
            <button
              key={i.name}
              type="button"
              aria-pressed={i.name === name}
              onClick={() => setName(i.name)}
              className="h-7 cursor-pointer rounded-sm bg-surface-2 px-2.5 font-mono text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] aria-pressed:text-(--ink)"
            >
              {i.name}
            </button>
          ))}
        </div>
        <TabsContent value="cli" dir="ltr" className={CODE}>
          <span className="text-muted-foreground"># {item.component} · {options}</span>
          {"\n"}
          <span className="text-(--ink)">$</span> {addPrefix(pm)} <span className="text-(--ink-3)">@dahomey/{item.name}</span>
          {"\n\n"}
          <span className="text-muted-foreground">
            #{" "}
            {t.rich("firstTime", {
              link: (chunks) => (
                <Link href={SETUP_HREF} className="text-foreground underline underline-offset-4">
                  {chunks}
                </Link>
              ),
            })}
          </span>
          {copy}
        </TabsContent>
        <TabsContent value="code" dir="ltr" className={CODE}>
          <span className="text-(--ink-2)">import</span> {`{ ${item.component} }`} <span className="text-(--ink-2)">from</span>{" "}
          <span className="text-(--ink-3)">{`"${importLine(item).split('"')[1]}"`}</span>
          {"\n\n"}
          <span className="text-(--ink-2)">export function</span> Demo() {"{"}
          {"\n  "}
          <span className="text-(--ink-2)">return</span> {item.usage}
          {"\n}"}
          {copy}
        </TabsContent>
        <TabsContent value="ia" className={CODE}>
          <span className="text-muted-foreground"># {t("pasteIn")}</span>
          {"\n"}
          {t.rich("prompt.line1", { ...promptVars, pkg: (chunks) => <span className="text-(--ink-3)">{chunks}</span> })}
          {"\n"}
          {t("prompt.line2", promptVars)}
          {"\n"}
          {t.rich("prompt.line3", {
            ...promptVars,
            c1: () => swatch(palette.primary),
            c2: () => swatch(palette.brand2),
            c3: () => swatch(palette.brand3),
          })}
          {"\n"}
          {t("prompt.line4")}
          {copy}
        </TabsContent>
      </Tabs>
    </div>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Boxes, Palette, Search, Terminal } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useLabel } from "@/i18n/labels";
import { useLocalHref } from "@/i18n/use-local-href";
import { PRESET_IDS, PRESETS } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { Badge } from "@/registry/dahomey/ui/badge";
import { Button } from "@/registry/dahomey/ui/button";
import { Checkbox } from "@/registry/dahomey/ui/checkbox";
import { Input } from "@/registry/dahomey/ui/input";
import { Switch } from "@/registry/dahomey/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";
import { toast } from "@/registry/dahomey/ui/toast";
import { ChamferCta } from "@/components/dahomey/ui/chamfer-cta";
import { RevealTitle } from "@/components/dahomey/motion/reveal-title";
import { Figure, Frame, GlowTile, OutlineButton, RuleLabel, type Tone } from "@/components/chrome/parts";
import { useFormat } from "@/components/chrome/use-format";
import { InstallWays } from "./install-ways";
import { StickyStack } from "./sticky-stack";
import { useThemeActions } from "./theme-actions";

/* ---------- Journey card: step, text and « tu choisis » on the left, a figure on the right ---------- */

function JourneyCard({
  id,
  step,
  of,
  name,
  icon,
  tone,
  title,
  body,
  chooseLabel,
  choose,
  action,
  children,
}: {
  id: string;
  step: number;
  of: number;
  name: string;
  icon: ReactNode;
  tone: Tone;
  title: string;
  body: ReactNode;
  chooseLabel: string;
  choose: string[];
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div id={id} className="scroll-mt-28">
      <Frame marks={false} innerClassName="relative">
        <article aria-labelledby={`${id}-title`} className="dd-stack-body grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-10 lg:p-10">
          <div className="flex min-w-0 flex-col">
            <div className="flex items-center gap-3">
              <GlowTile tone={tone} size={44} idle="breathe">
                {icon}
              </GlowTile>
              <span className="flex items-baseline gap-2 font-mono text-[12px] tracking-[0.08em] text-muted-foreground uppercase">
                <span className="text-[15px] font-semibold text-foreground tabular-nums">
                  {step}
                  <span className="text-muted-foreground">/{of}</span>
                </span>
                <span aria-hidden="true">·</span>
                {name}
              </span>
            </div>
            <RevealTitle as="h3" id={`${id}-title`} lines={[title]} className="dd-title mt-7 text-balance text-[32px] leading-[1.04] text-foreground sm:text-[40px] lg:mt-9 lg:text-[44px]" />
            <p className="mt-5 max-w-[440px] text-pretty text-[16px] leading-relaxed font-medium text-foreground/70">{body}</p>
            {action && <div className="mt-6">{action}</div>}
            <div className="mt-7 lg:mt-auto">
              <RuleLabel>{chooseLabel}</RuleLabel>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {choose.map((c) => (
                  <li key={c} className="rounded-full bg-primary px-2.5 py-1 text-[12px] font-semibold text-primary-foreground transition-colors duration-400">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="min-h-[340px] min-w-0 lg:min-h-0">{children}</div>
        </article>
        {/* Cards further down the pile recede a little. */}
        <span aria-hidden="true" className="dd-stack-dim" />
      </Frame>
    </div>
  );
}

/* ---------- Components: six live demos in one panel ---------- */

function Cell({ label, meta, children }: { label: string; meta: string; children: ReactNode }) {
  return (
    <div className="relative flex min-h-[176px] flex-col bg-[var(--dd-fig)] px-4 pt-9 pb-4">
      <span className="absolute top-3 left-3.5 font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{label}</span>
      <span className="absolute top-3 right-3.5 font-mono text-[10.5px] text-muted-foreground/70">{meta}</span>
      <div className="grid flex-1 place-items-center">{children}</div>
    </div>
  );
}

function DemoGrid() {
  const t = useTranslations("home.demo");
  const [count, setCount] = useState(0);
  const save = () =>
    toast.promise(new Promise((resolve) => window.setTimeout(resolve, 1400)), { loading: t("saving"), success: t("saved"), error: t("failed") });
  return (
    <div className="grid grid-cols-2 gap-px bg-[var(--tk-line)] sm:grid-cols-3">
      <Cell label="button" meta={t("variants")}>
        <div className="grid justify-items-center gap-2">
          <div className="flex gap-1.5">
            <Button size="sm" onClick={() => setCount((c) => c + 1)}>
              {t("continue")}
            </Button>
            <Button size="sm" variant="tonal">
              {t("tonal")}
            </Button>
          </div>
          <p className="h-4 text-[11px] text-muted-foreground" aria-live="polite">
            {count > 0 ? t("continued", { count }) : t("pressEnter")}
          </p>
        </div>
      </Cell>
      <Cell label="switch · checkbox" meta={t("keyboard")}>
        <div className="grid gap-2.5 text-[12.5px]">
          <label className="flex cursor-pointer items-center gap-2.5">
            <Switch defaultChecked aria-label={t("updates")} />
            {t("updates")}
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-muted-foreground">
            <Checkbox aria-label={t("newsletter")} />
            {t("newsletter")}
          </label>
        </div>
      </Cell>
      <Cell label="input" meta={t("noHalo")}>
        <div className="grid w-full max-w-[200px] gap-1">
          <label htmlFor="dd-email" className="text-[12px] font-medium">
            {t("email")}
          </label>
          <Input id="dd-email" type="email" placeholder={t("emailPlaceholder")} autoComplete="off" className="h-8 text-[13px]" />
        </div>
      </Cell>
      <Cell label="tabs" meta={t("animated")}>
        <Tabs defaultValue="apercu" className="items-center gap-2.5">
          <TabsList aria-label={t("tabsDemo")}>
            <TabsTrigger value="apercu">{t("preview")}</TabsTrigger>
            <TabsTrigger value="code">{t("code")}</TabsTrigger>
          </TabsList>
          <TabsContent value="apercu" className="text-[11.5px] text-muted-foreground">
            {t("previewText")}
          </TabsContent>
          <TabsContent value="code" className="text-[11.5px] text-muted-foreground">
            {t("codeText")}
          </TabsContent>
        </Tabs>
      </Cell>
      <Cell label="badge" meta={t("fromTheme")}>
        <div className="flex max-w-[200px] flex-wrap justify-center gap-1.5">
          <Badge variant="tonal">
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            {t("online")}
          </Badge>
          <Badge>{t("delivered")}</Badge>
          <Badge variant="outline">{t("archived")}</Badge>
          <Badge variant="silver">Pro</Badge>
        </div>
      </Cell>
      <Cell label="toast" meta={t("stackable")}>
        <div className="flex gap-1.5">
          <Button size="sm" variant="soft" onClick={save}>
            {t("save")}
          </Button>
          <Button size="sm" variant="tonal" onClick={() => toast.success(t("itemArchived"), { description: t("justNow") })}>
            {t("archive")}
          </Button>
        </div>
      </Cell>
    </div>
  );
}

/* ---------- Figure 1: find, the six universes as an index under a search field ---------- */

export type JourneyUniverse = { id: string; label: string; href: string; count: number };

function FindFigure({ universes, total }: { universes: JourneyUniverse[]; total: string }) {
  const t = useTranslations("home.journey");
  const label = useLabel();
  const { number } = useFormat();
  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-5">
      <div className="flex h-11 items-center gap-2.5 border border-[var(--tk-edge)] bg-surface-1 px-3 text-[14px] text-muted-foreground">
        <Search className="size-4" aria-hidden="true" />
        <span className="flex-1 truncate">
          {t("searchAmong", { total })}
          <span className="dd-caret ms-0.5 inline-block h-4 w-px translate-y-[3px] bg-foreground" aria-hidden="true" />
        </span>
        <kbd className="border border-[var(--tk-line)] px-1.5 py-0.5 font-mono text-[11px] text-foreground">⌘K</kbd>
      </div>
      <ul className="dd-index">
        {universes.map((u) => (
          <li key={u.id}>
            <Link href={u.href}>
              {label(u.label, u.id)}
              <b>{number(u.count)}</b>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Figure 4: adapt, the theme tokens live, five presets one click away ---------- */

function AdaptFigure() {
  const t = useTranslations("home.journey");
  const d = useTranslations("home.demo");
  const { mode, preset, custom, pickPreset } = useThemeActions();
  const { mode: m } = useTheme();
  const active = custom ?? PRESETS[preset][m];
  return (
    <div className="grid h-full content-start gap-4 p-4 sm:p-5">
      <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={t("quickThemes")}>
        {PRESET_IDS.slice(0, 5).map((id) => {
          const p = PRESETS[id][mode];
          const on = !custom && preset === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              aria-label={t("themeLabel", { name: PRESETS[id].label })}
              onClick={(e) => pickPreset(id, e)}
              className={cn(
                "flex h-12 cursor-pointer flex-col justify-end gap-1 border bg-surface-1 p-1.5 outline-none transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring",
                on ? "border-foreground/60" : "border-[var(--tk-line)]",
              )}
            >
              <span aria-hidden="true" className="flex h-4 gap-0.5">
                <i className="flex-[2] rounded-[2px]" style={{ background: p.primary }} />
                <i className="flex-1 rounded-[2px]" style={{ background: p.brand2 }} />
                <i className="flex-1 rounded-[2px]" style={{ background: p.brand3 }} />
              </span>
              <span className="truncate font-mono text-[9.5px] text-muted-foreground uppercase">{PRESETS[id].label}</span>
            </button>
          );
        })}
      </div>
      <pre className="overflow-x-auto border border-[var(--tk-line)] bg-surface-1 p-4 font-mono text-[12.5px] leading-[1.75] text-foreground/80">
        <span className="text-muted-foreground">{"/* globals.css */"}</span>
        {"\n:root {\n"}
        {(
          [
            ["--primary", active.primary],
            ["--brand-2", active.brand2],
            ["--brand-3", active.brand3],
          ] as const
        ).map(([k, v]) => (
          <span key={k}>
            {"  "}
            <span className="text-(--dd-ink)">{k}</span>: <i className="inline-block size-2.5 rounded-[2px] align-[-1px]" style={{ background: v }} aria-hidden="true" /> <span className="text-foreground uppercase">{v}</span>;{"\n"}
          </span>
        ))}
        {"}"}
      </pre>
      <div className="flex flex-wrap items-center gap-2 border border-[var(--tk-line)] bg-surface-1 p-3">
        <Button size="sm">{d("continue")}</Button>
        <Button size="sm" variant="tonal">
          {d("tonal")}
        </Button>
        <Badge variant="tonal">
          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
          {d("online")}
        </Badge>
        <Switch defaultChecked aria-label={d("demo")} />
      </div>
    </div>
  );
}

/**
 * Four steps, from finding an element to making it yours, as the reference's pile of cards:
 * each card pins under the bar and the next one slides over it.
 */
export function Journey({ total, essentials, universes, catalogueHref }: { total: string; essentials: number; universes: JourneyUniverse[]; catalogueHref: string }) {
  const t = useTranslations("home.journey");
  const local = useLocalHref();
  return (
    <StickyStack>
      {[
        <JourneyCard
          key="trouve"
          id="etape-trouver"
          step={1}
          of={4}
          name={t("find")}
          icon={<Search />}
          tone="primary"
          title={t("findTitle")}
          body={t("findBody", { total })}
          action={
            <ChamferCta href={local(catalogueHref)} size="sm">
              {t("openCatalogue")}
            </ChamferCta>
          }
          chooseLabel={t("findChoose")}
          choose={[t("find1"), t("find2"), t("find3"), t("find4")]}
        >
          <Figure index={1} caption={t("findCaption")} status={t("findStatus")} className="h-full">
            <FindFigure universes={universes} total={total} />
          </Figure>
        </JourneyCard>,
        <JourneyCard
          key="essaie"
          id="etape-essayer"
          step={2}
          of={4}
          name={t("try")}
          icon={<Boxes />}
          tone="brand2"
          title={t("tryTitle")}
          body={t("tryBody", { count: essentials })}
          action={
            <OutlineButton href={local("/docs")} size="sm">
              {t("allComponents")}
            </OutlineButton>
          }
          chooseLabel={t("tryChoose")}
          choose={["Button", "Switch", "Input", "Tabs", "Badge", "Toast"]}
        >
          <Figure index={2} caption={t("tryCaption")} status={t("tryStatus")} className="h-full">
            <DemoGrid />
          </Figure>
        </JourneyCard>,
        <div key="installe" id="installation" className="scroll-mt-28">
          <JourneyCard
            id="etape-installer"
            step={3}
            of={4}
            name={t("install")}
            icon={<Terminal />}
            tone="brand3"
            title={t("installTitle")}
            body={t("installBody")}
            action={
              <OutlineButton href={local("/docs")} size="sm">
                {t("installGuide")}
              </OutlineButton>
            }
            chooseLabel={t("installChoose")}
            choose={[t("install1"), t("install2"), t("install3")]}
          >
            <Figure index={3} caption={t("installCaption")} status={t("installStatus")} className="h-full" bodyClassName="overflow-y-auto p-4 sm:p-5 [&_.grid]:grid-cols-1">
              <InstallWays />
            </Figure>
          </JourneyCard>
        </div>,
        <JourneyCard
          key="adapte"
          id="etape-adapter"
          step={4}
          of={4}
          name={t("adapt")}
          icon={<Palette />}
          tone="primary"
          title={t("adaptTitle")}
          body={t("adaptBody")}
          action={
            <OutlineButton href="#themes" size="sm">
              {t("seeThemes")}
            </OutlineButton>
          }
          chooseLabel={t("adaptChoose")}
          choose={[t("adapt1"), t("adapt2"), t("adapt3")]}
        >
          <Figure index={4} caption={t("adaptCaption")} status={t("adaptStatus")} className="h-full">
            <AdaptFigure />
          </Figure>
        </JourneyCard>,
      ]}
    </StickyStack>
  );
}


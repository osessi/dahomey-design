"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { PRESETS, type PresetId } from "@/lib/theme/presets";
import { cn } from "@/lib/utils";
import { signFromString, signToBits, SIGN_COUNT } from "@/lib/fa";
import { AvatarDu } from "@/registry/dahomey/ui/avatar-du";
import { Badge } from "@/registry/dahomey/ui/badge";
import { Button, buttonVariants } from "@/registry/dahomey/ui/button";
import { Link } from "@/i18n/navigation";
import { FaLoader } from "@/registry/dahomey/ui/fa-loader";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import { Input } from "@/registry/dahomey/ui/input";
import { Switch } from "@/registry/dahomey/ui/switch";
import { Figure, Frame } from "@/components/chrome/parts";
import { useModeOptions, useThemeActions } from "./theme-actions";
import { Segmented } from "./segmented";
import { useDemosPaused } from "./demo-pause";
import { useReducedMotion } from "./use-reduced-motion";

/** One signature: a HUD figure with the live demo, then its name, text and package. */
function SignatureCard({
  index,
  caption,
  status,
  name,
  pkg,
  fresh,
  text,
  children,
  bodyClassName,
}: {
  index: number;
  caption: string;
  status: ReactNode;
  name: string;
  pkg: string;
  fresh?: boolean;
  text: string;
  children: ReactNode;
  bodyClassName?: string;
}) {
  const t = useTranslations("home.sig");
  return (
    <Frame className="h-full" innerClassName="flex h-full flex-col gap-5 p-3 sm:p-3.5">
      <Figure index={index} caption={caption} status={status} className="h-[300px] max-sm:h-auto" bodyClassName={cn("grid place-items-center", bodyClassName)}>
        {children}
      </Figure>
      <div className="flex items-start gap-4 px-2 pb-2">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-[19px] font-normal tracking-[-0.02em] text-foreground">
            {name}
            {fresh && (
              <Badge variant="silver" className="text-(--dd-ink)">
                {t("new")}
              </Badge>
            )}
          </h3>
          <p className="mt-1.5 max-w-[440px] text-[14.5px] leading-relaxed text-foreground/70">{text}</p>
        </div>
        <span className="ms-auto shrink-0 pt-1.5 font-mono text-[11px] text-muted-foreground max-sm:hidden">{pkg}</span>
      </div>
    </Frame>
  );
}

function FaLoaderFigure({ fresh }: { fresh: boolean }) {
  const t = useTranslations("home.sig");
  const reduced = useReducedMotion();
  const paused = useDemosPaused();
  const [n, setN] = useState(178);
  const [sending, setSending] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((e) => setOnScreen(e.some((x) => x.isIntersecting)));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (reduced || paused || !onScreen) return;
    const id = window.setInterval(() => setN((i) => (i * 97 + 59) & 0xff), 1800);
    return () => window.clearInterval(id);
  }, [reduced, paused, onScreen]);
  useEffect(() => {
    if (!sending) return;
    const id = window.setTimeout(() => setSending(false), 2200);
    return () => window.clearTimeout(id);
  }, [sending]);
  const bits = n.toString(2).padStart(8, "0");
  return (
    <SignatureCard
      index={1}
      caption="fa-loader"
      status={t("signOf", { n: n + 1, total: SIGN_COUNT })}
      name="Fa Loader"
      pkg="@dahomey/fa-loader"
      fresh={fresh}
      text={t("faLoaderText")}
    >
      <div className="grid justify-items-center gap-6 py-6">
        <span ref={ref} aria-hidden="true" data-testid="fa-walk" data-sign={n} className={cn("text-primary transition-colors duration-400", !paused && onScreen && "dh-fa-run")}>
          <FaSign sign={n} size={96} />
        </span>
        <p aria-hidden="true" className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          {t("sign")} <span className="text-foreground">{bits}</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button size="sm" loading={sending} loadingLabel={t("sending")} onClick={() => setSending(true)}>
            {t("send")}
          </Button>
          <span className={cn(buttonVariants({ variant: "tonal", size: "sm" }), "pointer-events-none")}>
            <FaLoader size="sm" color="currentColor" label={t("sync")} sign={105} />
            {t("sync")}
          </span>
        </div>
      </div>
    </SignatureCard>
  );
}

const TEAM = ["Afi", "Kossi", "Mawuli", "Yao", "Nadia", "Léa"];

function AvatarFigure({ fresh }: { fresh: boolean }) {
  const t = useTranslations("home.sig");
  const [name, setName] = useState("Sêssi");
  const seed = name.trim() || t("anonymous");
  const bits = signToBits(signFromString(seed));
  return (
    <SignatureCard
      index={2}
      caption="avatar-du"
      status={t("live")}
      name="Avatar Dù"
      pkg="@dahomey/avatar-du"
      fresh={fresh}
      text={t("avatarText")}
    >
      <div className="grid w-full justify-items-center gap-5 px-6 py-6">
        <div className="flex items-center gap-4">
          <AvatarDu seed={seed} size="xl" className="rounded-2xl! transition-colors duration-400" />
          <div>
            <b className="block min-h-6 text-[16px] font-medium tracking-[-0.01em]">{seed}</b>
            <span className="font-mono text-[11px] text-muted-foreground">
              {bits.slice(0, 4)} {bits.slice(4)}
            </span>
          </div>
        </div>
        <Input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder={t("typeName")} aria-label={t("nameLabel")} className="max-w-[260px]" />
        <div className="flex flex-wrap justify-center gap-1.5">
          {TEAM.map((n) => (
            <button key={n} type="button" title={n} onClick={() => setName(n)} className="cursor-pointer rounded-lg outline-none transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring">
              <AvatarDu seed={n} size="sm" />
            </button>
          ))}
        </div>
      </div>
    </SignatureCard>
  );
}

function SilverFigure() {
  const t = useTranslations("home.sig");
  const [paused, setPaused] = useState(false);
  return (
    <SignatureCard
      index={3}
      caption="silver"
      status={
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)} className="flex cursor-pointer items-center gap-1 uppercase outline-none hover:text-foreground focus-visible:text-foreground">
          {paused ? <Play className="size-2.5" /> : <Pause className="size-2.5" />}
          {paused ? t("resume") : t("freeze")}
        </button>
      }
      name={t("silverTitle")}
      pkg=".dahomey-silver"
      text={t("silverText")}
      bodyClassName={paused ? "home-silver-paused" : undefined}
    >
      <div className="grid justify-items-center gap-5 py-6">
        <div className="dahomey-silver w-[250px] rounded-[14px] bg-surface-1 p-4">
          <div className="mb-1.5 flex items-center gap-2">
            <VerifiedBadge size={20} animate={false} />
            <b className="text-sm font-semibold">{t("premiumCard")}</b>
            <Badge variant="silver" className="ms-auto">
              Pro
            </Badge>
          </div>
          <p className="text-[12.5px] text-muted-foreground">{t("premiumText")}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button size="sm" variant="silver">
            {t("silver")}
          </Button>
          <Link href="/pro" className={cn(buttonVariants({ size: "sm" }), "dahomey-silver home-cta-silver font-semibold")}>
            {t("goPro")}
          </Link>
        </div>
      </div>
    </SignatureCard>
  );
}

const VALIDATED: PresetId[] = ["laterite", "kente", "ouidah", "encre"];

function ThemeFigure() {
  const t = useTranslations("home.sig");
  const modeOptions = useModeOptions();
  const { preset, mode, custom, pickPreset, pickMode } = useThemeActions();
  const [notify, setNotify] = useState(true);
  return (
    <SignatureCard
      index={4}
      caption={t("liveTheme")}
      status="--primary"
      name={t("themePicker")}
      pkg="--primary"
      text={t("themePickerText")}
    >
      <div className="grid w-full grid-cols-2 items-start gap-2.5 px-4 py-6 max-sm:grid-cols-1">
        <div className="grid content-start gap-2.5 rounded-xl bg-surface-1 p-3 transition-colors duration-400">
          <div className="flex items-center justify-between text-[12.5px] font-semibold">
            <label htmlFor="dd-notify">{t("notifications")}</label>
            <Switch id="dd-notify" checked={notify} onCheckedChange={setNotify} aria-label={t("notifications")} />
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
            <i className="block h-full w-[62%] rounded-full bg-primary transition-colors duration-400" />
          </div>
          <div className="flex gap-1.5">
            <Button size="xs">{t("save")}</Button>
            <Button size="xs" variant="tonal">
              {t("cancel")}
            </Button>
          </div>
        </div>
        <div className="grid content-start gap-2">
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={t("theme")}>
            {VALIDATED.map((id) => {
              const on = !custom && preset === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  onClick={(e) => pickPreset(id, e)}
                  className={cn(
                    "flex h-8 cursor-pointer items-center gap-2 rounded-md bg-surface-1 px-2 text-start text-[12px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                    on && "dahomey-silver text-foreground",
                  )}
                >
                  <i className="size-3 shrink-0 rounded-[3px]" style={{ background: PRESETS[id][mode].primary }} />
                  {PRESETS[id].label}
                </button>
              );
            })}
          </div>
          <Segmented label={t("mode")} className="w-full" value={mode} onChange={pickMode} options={modeOptions} />
        </div>
      </div>
    </SignatureCard>
  );
}

export function Signatures({ fresh }: { fresh: string[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      <li>
        <FaLoaderFigure fresh={fresh.includes("fa-loader")} />
      </li>
      <li>
        <AvatarFigure fresh={fresh.includes("avatar-du")} />
      </li>
      <li>
        <SilverFigure />
      </li>
      <li>
        <ThemeFigure />
      </li>
    </ul>
  );
}

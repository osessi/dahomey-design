"use client";

import * as React from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { animatedIconHref, ICON_ENTRIES, iconSlug, type IconEntry } from "@/lib/animated-icons/items";
import { type AnimatedIconHandle, useIconTrigger } from "@/registry/dahomey/ui/animated-icon/animated-icon";
import { iconsForList } from "@/registry/dahomey/ui/animated-icon/icon-by-keyword";
import { SidebarSimpleIcon } from "@/registry/dahomey/ui/animated-icon/sidebar-simple";
import { staged } from "@/registry/dahomey/ui/motion/motion-tokens";
import { ANIMATED_ICONS } from "./icons";

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const BUTTON = cn(
  "inline-flex h-8 items-center gap-2 rounded-md bg-surface-2 px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-3 motion-reduce:transition-none",
  FOCUS,
);

/* ------------------------------------------------------------------ grid */

function IconTile({ entry, register }: { entry: IconEntry; register: (name: string, handle: AnimatedIconHandle | null) => void }) {
  const Icon = ANIMATED_ICONS[entry.name];
  const { iconRef, triggerProps } = useIconTrigger();
  const setRef = React.useCallback(
    (handle: AnimatedIconHandle | null) => {
      iconRef.current = handle;
      register(entry.name, handle);
    },
    [entry.name, iconRef, register],
  );
  return (
    <Link
      href={animatedIconHref(iconSlug(entry.name))}
      {...triggerProps}
      className={cn("group grid min-h-[132px] content-between gap-4 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 motion-reduce:transition-none", FOCUS)}
      data-icon={entry.name}
    >
      <Icon ref={setRef} trigger="manual" size={28} className="text-foreground" />
      <span className="grid gap-0.5">
        <span className="text-[13px] font-medium">{entry.title}</span>
        <code className="truncate font-mono text-[11px] text-muted-foreground">{entry.name}</code>
      </span>
    </Link>
  );
}

/** Every icon of one section (or all), each tile a link that plays its icon on hover or focus. */
export function IconGrid({ section, playAll = true }: { section?: IconEntry["section"]; playAll?: boolean }) {
  const entries = section ? ICON_ENTRIES.filter((e) => e.section === section) : ICON_ENTRIES;
  const handles = React.useRef(new Map<string, AnimatedIconHandle>());
  const timers = React.useRef<number[]>([]);
  const register = React.useCallback((name: string, handle: AnimatedIconHandle | null) => {
    if (handle) handles.current.set(name, handle);
    else handles.current.delete(name);
  }, []);
  React.useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const wave = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = entries.map((e, i) => window.setTimeout(() => handles.current.get(e.name)?.start(), staged(i, 0.05, 2) * 1000));
  };
  return (
    <div className="grid gap-3">
      {playAll && (
        <div>
          <button type="button" onClick={wave} className={BUTTON}>
            Jouer tous les gestes
          </button>
        </div>
      )}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" data-testid={`icon-grid-${section ?? "all"}`}>
        {entries.map((e) => (
          <li key={e.name}>
            <IconTile entry={e} register={register} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ navigation */

const NAV: { name: string; label: string; badge?: number }[] = [
  { name: "house", label: "Accueil" },
  { name: "envelope", label: "Messages", badge: 4 },
  { name: "bell", label: "Notifications", badge: 2 },
  { name: "kanban", label: "Projets" },
  { name: "users-three", label: "Équipe" },
  { name: "chart-line-up", label: "Rapports" },
  { name: "gear", label: "Réglages" },
];

function NavRow({ name, label, badge, active, compact, onSelect }: { name: string; label: string; badge?: number; active: boolean; compact: boolean; onSelect: () => void }) {
  const Icon = ANIMATED_ICONS[name];
  const { iconRef, triggerProps } = useIconTrigger();
  return (
    <button
      type="button"
      {...triggerProps}
      onClick={onSelect}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground motion-reduce:transition-none",
        "aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground",
        FOCUS,
      )}
    >
      <Icon ref={iconRef} trigger="manual" size={18} />
      <span className={compact ? "sr-only" : "flex-1 truncate"}>{label}</span>
      {badge && !compact ? <span className="rounded-full bg-primary px-1.5 font-mono text-[11px] leading-[18px] text-primary-foreground">{badge}</span> : null}
    </button>
  );
}

/** A real navigation: each row plays its icon when the row (not only the icon) is hovered or focused. */
export function NavDemo() {
  const [current, setCurrent] = React.useState("house");
  const { iconRef, triggerProps } = useIconTrigger();
  const [collapsed, setCollapsed] = React.useState(false);
  const selected = NAV.find((n) => n.name === current)!;
  return (
    <div
      className={cn("grid overflow-hidden rounded-xl bg-surface-1", collapsed ? "sm:grid-cols-[52px_minmax(0,1fr)]" : "sm:grid-cols-[220px_minmax(0,1fr)]")}
      data-testid="nav-demo"
    >
      <nav aria-label="Navigation de démonstration" className={cn("grid content-start gap-0.5 p-2", collapsed && "hidden sm:grid")}>
        {NAV.map((n) => (
          <NavRow key={n.name} {...n} compact={collapsed} active={current === n.name} onSelect={() => setCurrent(n.name)} />
        ))}
      </nav>
      <div className="grid min-h-[260px] content-start gap-3 bg-[var(--panel)] p-4 sm:rounded-l-xl">
        <div className="flex items-center gap-2">
          <button
            type="button"
            {...triggerProps}
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Afficher le menu" : "Masquer le menu"}
            className={cn("grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground motion-reduce:transition-none", FOCUS)}
          >
            <SidebarSimpleIcon ref={iconRef} trigger="manual" size={18} intent={collapsed ? "expand" : "collapse"} />
          </button>
          <p className="text-[15px] font-semibold tracking-[-0.01em]">{selected.label}</p>
        </div>
        <p className="max-w-[46ch] text-[13px] leading-relaxed text-muted-foreground">
          Passe sur une ligne ou parcours le menu au clavier : chaque icône joue son geste une fois, puis se tait. Le bouton du menu annonce par son geste s&apos;il va masquer ou
          afficher la barre.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ keywords */

const SAMPLE = [
  "Signature électronique conforme eIDAS",
  "Relances de paiement automatiques",
  "Export CSV et Excel en un clic",
  "Tableau de bord en temps réel",
  "Planning des sessions et des salles",
  "Visioconférence intégrée",
  "Accès sécurisé par mot de passe et 2FA",
  "Support par chat sept jours sur sept",
].join("\n");

/** Type lines, see the icon each one gets, chosen line by line or for the whole list. */
export function KeywordPlayground() {
  const [text, setText] = React.useState(SAMPLE);
  const [together, setTogether] = React.useState(true);
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 20);
  const icons = together ? iconsForList(lines) : lines.map((l) => iconsForList([l])[0]);
  const id = React.useId();
  return (
    <div className="grid gap-3 lg:grid-cols-2" data-testid="keyword-playground">
      <div className="grid content-start gap-2">
        <label htmlFor={`${id}-text`} className="text-[13px] font-medium">
          Une ligne par fonctionnalité
        </label>
        <textarea
          id={`${id}-text`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={9}
          spellCheck={false}
          className="w-full resize-y rounded-lg bg-surface-2 p-3 font-mono text-[12.5px] leading-relaxed text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <input type="checkbox" checked={together} onChange={(e) => setTogether(e.target.checked)} className="size-4 accent-[var(--primary)]" />
          Choisir pour toute la liste (pas deux fois la même icône quand c&apos;est possible)
        </label>
      </div>
      <ul className="grid content-start gap-1.5 rounded-xl bg-surface-1 p-3" aria-label="Icônes choisies" aria-live="polite">
        {lines.length === 0 ? <li className="p-2 text-[13px] text-muted-foreground">Écris une ligne à gauche.</li> : null}
        {lines.map((line, i) => {
          const Icon = icons[i];
          return (
            <li key={`${i}-${line}`} className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-[13px]">
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2 text-primary">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">{line}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ item previews */

function SizeRow({ name }: { name: string }) {
  const Icon = ANIMATED_ICONS[name];
  return (
    <ul className="flex flex-wrap items-end gap-5" aria-label="Tailles">
      {[16, 20, 24, 32].map((size) => (
        <li key={size} className="grid justify-items-center gap-1.5 text-muted-foreground">
          <Icon size={size} className="text-foreground" />
          <span className="font-mono text-[11px]">{size}</span>
        </li>
      ))}
    </ul>
  );
}

/** One icon at size, replayable, by itself and inside a button. */
export function IconPreview({ name }: { name: string }) {
  const entry = ICON_ENTRIES.find((e) => e.name === name)!;
  const Icon = ANIMATED_ICONS[name];
  const big = React.useRef<AnimatedIconHandle>(null);
  const { iconRef, triggerProps } = useIconTrigger();
  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="grid min-h-[260px] place-items-center rounded-xl bg-surface-1 p-6">
        <div className="grid justify-items-center gap-5">
          <Icon ref={big} size={96} className="text-foreground" data-testid="icon-preview" />
          <button type="button" onClick={() => big.current?.start()} className={BUTTON}>
            Rejouer
          </button>
        </div>
      </div>
      <div className="grid gap-3">
        <div className="grid content-center gap-3 rounded-xl bg-surface-1 p-5">
          <p className="text-[12px] text-muted-foreground">Seule, au survol</p>
          <SizeRow name={name} />
        </div>
        <div className="grid content-center gap-3 rounded-xl bg-surface-1 p-5">
          <p className="text-[12px] text-muted-foreground">Dans un bouton, jouée par le bouton</p>
          <div>
            <button type="button" {...triggerProps} className={BUTTON}>
              <Icon ref={iconRef} trigger="manual" size={16} />
              {entry.title}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The base item: a toolbar whose buttons play their icons, and the family at a glance. */
function ToolbarButton({ name, label }: { name: string; label: string }) {
  const Icon = ANIMATED_ICONS[name];
  const { iconRef, triggerProps } = useIconTrigger();
  return (
    <button type="button" {...triggerProps} className={BUTTON}>
      <Icon ref={iconRef} trigger="manual" size={16} />
      {label}
    </button>
  );
}

export function CorePreview() {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-1 p-4">
        <ToolbarButton name="magnifying-glass" label="Rechercher" />
        <ToolbarButton name="bell" label="Notifications" />
        <ToolbarButton name="phone" label="Appeler" />
        <ToolbarButton name="envelope-simple" label="Envoyer" />
        <ToolbarButton name="gear" label="Réglages" />
      </div>
      <NavDemo />
    </div>
  );
}

/** The live demo of any item of the family. */
export function AnimatedIconDemo({ slug }: { slug: string }) {
  if (slug === "animated-icon") return <CorePreview />;
  if (slug === "icon-by-keyword") return <KeywordPlayground />;
  return <IconPreview name={slug.replace(/^animated-icon-/, "")} />;
}

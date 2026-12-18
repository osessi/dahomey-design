"use client";

import { useId, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { Segmented } from "@/components/home/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { PACKAGE_MANAGERS, type PackageManager } from "@/lib/site/install";
import {
  FLOWS,
  FONTS,
  KIND_LABEL,
  LEADINGS,
  MEASURES,
  PRESETS,
  SIZES,
  findFont,
  fontSetup,
  matchingPreset,
  presetCss,
  presetStyle,
  typographyInstall,
  type FontOption,
  type PresetId,
  type TypographySettings,
} from "@/lib/typography/presets";
import { cn } from "@/lib/utils";
import { FONT_VARIABLES } from "./font-faces";
import "@/components/themes/themes.css";
import "./typography.css";

type Role = "heading" | "body" | "mono";
type Sample = "docs" | "article" | "notes";

const WEIGHTS = [
  { value: "400", label: "Normal" },
  { value: "500", label: "Moyen" },
  { value: "600", label: "Demi-gras" },
  { value: "700", label: "Gras" },
] as const;
const SPECIMEN_SIZES = [
  { value: "24", label: "24 px" },
  { value: "36", label: "36 px" },
  { value: "56", label: "56 px" },
] as const;
const KINDS = [
  { value: "all", label: "Toutes" },
  { value: "sans", label: "Sans-serif" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Chasse fixe" },
] as const;
const SAMPLES = [
  { value: "docs" as const, label: "Documentation" },
  { value: "article" as const, label: "Article" },
  { value: "notes" as const, label: "Notes de version" },
];

const DEFAULT_TEXT = "Les tisserands d'Abomey racontent l'histoire en couleurs.";

/*
 * The gallery and the studio sit under two headings of the page and share one
 * set of choices: a small store both read.
 */
let current: TypographySettings = PRESETS[0].settings;
const listeners = new Set<() => void>();
const store = {
  get: () => current,
  set(next: TypographySettings | ((s: TypographySettings) => TypographySettings)) {
    current = typeof next === "function" ? next(current) : next;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
const initial = () => PRESETS[0].settings;
function useSettings() {
  const settings = useSyncExternalStore(store.subscribe, store.get, initial);
  return [settings, store.set] as const;
}

/** The typeface gallery: every font on the visitor's own text; a click uses it for titles, text or code. */
export function TypographyGallery() {
  const [settings, setSettings] = useSettings();
  const [text, setText] = useState(DEFAULT_TEXT);
  const [weight, setWeight] = useState<(typeof WEIGHTS)[number]["value"]>("400");
  const [specimen, setSpecimen] = useState<(typeof SPECIMEN_SIZES)[number]["value"]>("36");
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("all");
  const textId = useId();
  const pick = (role: Role, font: FontOption) => setSettings((s) => ({ ...s, [role]: font.id }));
  const shown = FONTS.filter((f) => kind === "all" || f.kind === kind);
  return (
    <div className={cn("dh-wide not-prose @container my-6 grid grid-cols-[minmax(0,1fr)] gap-6", FONT_VARIABLES)}>
      {/* ---------------------------------------------------------- the gallery */}
      <section aria-label="Polices" className="grid min-w-0 gap-3">
        <div className="grid gap-2 rounded-xl bg-surface-1 p-2 @2xl:grid-cols-[minmax(0,1fr)_auto]">
          <label htmlFor={textId} className="sr-only">
            Ton texte
          </label>
          <input
            id={textId}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Écris ton texte"
            className="h-9 min-w-0 rounded-lg bg-surface-2 px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Segmented label="Graisse" value={weight} onChange={setWeight} options={WEIGHTS} />
            <Segmented label="Taille de l'aperçu" value={specimen} onChange={setSpecimen} options={SPECIMEN_SIZES} mono />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-1">
          <p className="text-[13px] text-muted-foreground">
            <b className="font-medium text-foreground">{FONTS.length} polices</b> libres (SIL Open Font License), à essayer sur ton texte.
          </p>
          <Segmented label="Famille" className="ml-auto max-sm:ml-0" value={kind} onChange={setKind} options={KINDS} />
        </div>
        <ul role="list" aria-label="Polices" className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))]">
          {shown.map((font) => (
            <FontTile key={font.id} font={font} text={text || DEFAULT_TEXT} weight={weight} size={Number(specimen)} settings={settings} onPick={pick} />
          ))}
        </ul>
      </section>

    </div>
  );
}

/** The reading studio: preset, sizes, live preview with the visitor's paragraph, and what to copy. */
export function TypographyTuner() {
  const [settings, setSettings] = useSettings();
  const [sample, setSample] = useState<Sample>("docs");
  const [paragraph, setParagraph] = useState("");
  const [pm, setPm] = useState<PackageManager>("pnpm");
  const preset = matchingPreset(settings);
  const paragraphId = useId();
  const set = (patch: Partial<TypographySettings>) => setSettings((s) => ({ ...s, ...patch }));

  return (
    <div className={cn("dh-wide not-prose @container my-6 grid grid-cols-[minmax(0,1fr)] gap-6", FONT_VARIABLES)}>
      <section aria-label="Réglages de lecture" className="grid min-w-0 gap-3 rounded-2xl bg-surface-1 p-2 @3xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2">
          <Panel title="Préréglage">
            <Segmented
              label="Préréglage"
              radio
              value={preset ?? ("" as PresetId)}
              onChange={(id) => setSettings(PRESETS.find((p) => p.id === id)!.settings)}
              options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
              className="flex-wrap"
            />
            {!preset && <p className="text-xs text-[var(--faint)]">Réglages personnalisés.</p>}
          </Panel>
          <Panel title="Polices">
            <Row label="Titres" value={findFont(settings.heading).name} />
            <Row label="Texte" value={findFont(settings.body).name} />
            <Row label="Code" value={findFont(settings.mono).name} />
            <p className="text-xs text-[var(--faint)]">Choisis-les dans la galerie ci-dessus.</p>
          </Panel>
          <Panel title="Mesures">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] text-muted-foreground">Taille</span>
              <div className="flex items-center gap-1 rounded-lg bg-surface-3 p-0.5">
                <StepButton label="Réduire la taille" disabled={settings.size <= SIZES[0]} onClick={() => set({ size: SIZES[SIZES.indexOf(settings.size) - 1] })}>
                  −
                </StepButton>
                <output aria-live="polite" className="w-14 text-center font-mono text-xs tabular-nums">
                  {settings.size} px
                </output>
                <StepButton label="Agrandir la taille" disabled={settings.size >= SIZES.at(-1)!} onClick={() => set({ size: SIZES[SIZES.indexOf(settings.size) + 1] })}>
                  +
                </StepButton>
              </div>
            </div>
            <Labeled label="Interligne">
              <Segmented label="Interligne" radio value={String(settings.leading)} onChange={(v) => set({ leading: Number(v) })} options={LEADINGS.map((l) => ({ value: String(l.value), label: l.label, title: `${l.value}` }))} />
            </Labeled>
            <Labeled label="Espacement">
              <Segmented label="Espacement entre les blocs" radio value={String(settings.flow)} onChange={(v) => set({ flow: Number(v) })} options={FLOWS.map((l) => ({ value: String(l.value), label: l.label, title: `${l.value} em` }))} />
            </Labeled>
            <Labeled label="Longueur de ligne">
              <Segmented
                label="Longueur de ligne"
                radio
                mono
                value={String(settings.measure)}
                onChange={(v) => set({ measure: v === "null" ? null : Number(v) })}
                options={MEASURES.map((m) => ({ value: String(m), label: m === null ? "Libre" : `${m}` }))}
              />
            </Labeled>
          </Panel>
          <Panel title="Ton texte">
            <label htmlFor={paragraphId} className="sr-only">
              Ton paragraphe
            </label>
            <textarea
              id={paragraphId}
              rows={4}
              value={paragraph}
              onChange={(e) => setParagraph(e.target.value)}
              placeholder="Colle un paragraphe : il remplace celui de l'exemple."
              className="min-h-24 w-full resize-y rounded-lg bg-surface-3 p-2.5 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Panel>
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2">
          <div className="flex flex-wrap items-center gap-2 px-1.5 pt-1">
            <p className="text-[13px] text-muted-foreground">
              <b className="font-medium text-foreground">{findFont(settings.heading).name}</b>
              {settings.body !== settings.heading && (
                <>
                  {" "}
                  et <b className="font-medium text-foreground">{findFont(settings.body).name}</b>
                </>
              )}
              , en direct
            </p>
            <Segmented label="Exemple" className="ml-auto" value={sample} onChange={setSample} options={SAMPLES} />
          </div>
          <div data-testid="typography-preview" className="min-w-0 overflow-hidden rounded-xl bg-background px-5 py-6 sm:px-8 sm:py-8">
            <article className="typography" style={{ ...presetStyle(settings), maxWidth: settings.measure === null ? undefined : `${settings.measure}ch` } as CSSProperties}>
              <SampleText sample={sample} paragraph={paragraph.trim()} />
            </article>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-xl bg-surface-2 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium">Installer</span>
              <Segmented label="Gestionnaire de paquets" className="ml-auto" mono value={pm} onChange={setPm} options={PACKAGE_MANAGERS.map((p) => ({ value: p, label: p }))} />
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-surface-3 py-1 pr-1 pl-3">
              <code data-testid="typography-install" className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground" title={typographyInstall(pm, settings)}>
                {typographyInstall(pm, settings)}
              </code>
              <CopyButton text={() => typographyInstall(pm, settings)} label="Copier la commande d'installation" compact className="h-7" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <CopyButton text={() => presetCss(settings)} label="Copier le CSS du réglage" caption="Copier le CSS" />
              <CopyButton text={() => fontSetup(settings)} label="Copier app/layout.tsx, qui charge les polices" caption="Copier app/layout.tsx" />
            </div>
            <pre className="max-h-40 overflow-auto rounded-lg bg-surface-3 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground" tabIndex={0} aria-label="CSS du réglage">
              {presetCss(settings)}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}

function FontTile({ font, text, weight, size, settings, onPick }: { font: FontOption; text: string; weight: string; size: number; settings: TypographySettings; onPick: (role: Role, font: FontOption) => void }) {
  const roles: { role: Role; label: string }[] = font.kind === "mono" ? [{ role: "mono", label: "Code" }] : [{ role: "heading", label: "Titres" }, { role: "body", label: "Texte" }];
  const active = roles.some(({ role }) => settings[role] === font.id);
  return (
    <li
      data-testid={`font-tile-${font.id}`}
      className={cn("grid content-between gap-4 rounded-xl bg-surface-1 p-4 outline-2 outline-offset-2 transition-[outline-color] duration-200", active ? "outline-primary" : "outline-transparent")}
      style={{ "--chip-bg": "var(--primary)", "--chip-ink": "var(--primary-foreground)" } as CSSProperties}
    >
      <p className="line-clamp-3 min-h-[3lh] leading-[1.15] tracking-[-0.01em] break-words text-foreground" style={{ fontFamily: `var(${font.variable})`, fontWeight: Number(weight), fontSize: size }}>
        {text}
      </p>
      <div className="grid gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <b className="text-sm font-semibold">{font.name}</b>
          <span className="truncate text-xs text-[var(--faint)]">
            {KIND_LABEL[font.kind]} · {font.designer}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {roles.map(({ role, label }) => {
            const on = settings[role] === font.id;
            return (
              <button
                key={role}
                type="button"
                aria-pressed={on}
                aria-label={`${font.name} pour les ${label.toLowerCase()}`}
                onClick={() => onPick(role, font)}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                  on ? "bg-(--chip-bg) text-(--chip-ink)" : "bg-surface-3 text-muted-foreground hover:text-foreground",
                )}
                // The rosette draws in --primary on --primary-foreground: inverted on the chip.
                style={on ? ({ "--primary": "var(--chip-ink)", "--primary-foreground": "var(--chip-bg)" } as CSSProperties) : undefined}
              >
                {on && <VerifiedBadge size={13} animate={false} />}
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </li>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 rounded-xl bg-surface-2 p-3">
      <h3 className="text-[13px] font-medium" style={{ margin: 0 }}>{title}</h3>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[13px]">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-7 cursor-pointer place-items-center rounded-md text-sm text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/** The sample texts, written for Dahomey; `paragraph` replaces the first paragraph after the lead. */
function SampleText({ sample, paragraph }: { sample: Sample; paragraph: string }) {
  if (sample === "article")
    return (
      <>
        <h1>Les tisserands d&apos;Abomey</h1>
        <p className="lead">Dans les ateliers du plateau, chaque tenture appliquée raconte un règne.</p>
        <p>
          {paragraph ||
            "Les artisans découpent des figures dans des toiles unies, puis les cousent sur un fond sombre. Chaque roi avait ses symboles : un poisson, un lion, un fusil. Lire une tenture, c'est lire une généalogie."}
        </p>
        <blockquote>
          <p>Un motif seul ne dit rien ; c&apos;est la suite des motifs qui fait le récit.</p>
        </blockquote>
        <h2>Des couleurs qui ont un sens</h2>
        <p>
          Le rouge, le jaune et le noir dominent. Ils ne servent pas seulement à décorer : ils séparent les scènes et guident l&apos;œil de gauche à droite, comme
          une phrase.
        </p>
        <ul>
          <li>Le fond sombre fait ressortir les figures.</li>
          <li>Les bordures marquent le début et la fin d&apos;un épisode.</li>
        </ul>
      </>
    );
  if (sample === "notes")
    return (
      <>
        <h1>Version 2.4</h1>
        <p className="lead">Publiée le 3 décembre 2026.</p>
        <p>{paragraph || "Cette version rend les thèmes plus rapides à installer et ajoute la typographie à la bibliothèque."}</p>
        <h2>Nouveautés</h2>
        <ul>
          <li>
            La page <strong>Typographie</strong> : onze polices libres, quatre préréglages.
          </li>
          <li>
            Une commande installe la feuille de style et les polices : <code>@dahomey/typographie</code>.
          </li>
        </ul>
        <h2>Corrections</h2>
        <ol>
          <li>Les listes imbriquées gardent leur retrait sur mobile.</li>
          <li>Le code long défile au lieu de déborder.</li>
        </ol>
      </>
    );
  return (
    <>
      <h1>Installer un composant</h1>
      <p className="lead">Copie un composant dans ton projet et modifie-le comme ton propre code.</p>
      <p>
        {paragraph || (
          <>
            Chaque composant s&apos;installe dans <code>components/dahomey</code>. La commande ajoute le fichier, les paquets qu&apos;il importe et les variables du
            thème qu&apos;il lit.
          </>
        )}
      </p>
      <h2>Avec la ligne de commande</h2>
      <ol>
        <li>
          Ouvre un terminal dans le dossier qui contient <code>components.json</code>.
        </li>
        <li>Lance la commande de chaque composant.</li>
      </ol>
      <pre tabIndex={0}>
        <code>pnpm dlx shadcn@latest add @dahomey/button</code>
      </pre>
      <h3>Options</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">Option</th>
            <th scope="col">Effet</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>--yes</code>
            </td>
            <td>Passe la confirmation.</td>
          </tr>
          <tr>
            <td>
              <code>--overwrite</code>
            </td>
            <td>Remplace les fichiers existants.</td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

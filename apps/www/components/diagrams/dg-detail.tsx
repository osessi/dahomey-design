"use client";

import { Link } from "@/i18n/navigation";
import * as React from "react";
import { CopyButton } from "@/components/site/copy-button";
import { PRESETS } from "@/lib/diagrams/catalogue";
import { familyCounts } from "@/lib/diagrams/filter";
import { installCommand, parseDiagram, reactSnippet, snapshotSvg, usageSnippet } from "@/lib/diagrams/export";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Diagram, type DiagramIcon } from "@/registry/dahomey/ui/diagrams/diagram";
import { DIAGRAM_FAMILY_LABELS, type DiagramData } from "@/registry/dahomey/ui/diagrams/geometry";
import { DgShell } from "./dg-shell";

const CodeEditor = React.lazy(() => import("@/components/site/code-editor"));

/** Every icon the presets use: an edited diagram may name any of them. */
const ALL_ICONS: Record<string, DiagramIcon> = Object.assign({}, ...PRESETS.map((p) => p.icons));
const ICON_NAMES = Object.keys(ALL_ICONS).sort();

const ROW =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none";

const json = (data: DiagramData) => JSON.stringify(data, null, 2);

/** One diagram: large and playable, its data editable live, copy React or SVG, install. */
export function DgDetail({ slug }: { slug: string }) {
  const preset = PRESETS.find((p) => p.slug === slug)!;
  const [text, setText] = React.useState(() => json(preset.data));
  const [data, setData] = React.useState<DiagramData>(preset.data);
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState("");
  const stage = React.useRef<HTMLDivElement>(null);
  const edited = text !== json(preset.data);
  const sameFamily = PRESETS.filter((p) => p.family === preset.family);
  const index = PRESETS.indexOf(preset);
  const prev = PRESETS[(index - 1 + PRESETS.length) % PRESETS.length];
  const next = PRESETS[(index + 1) % PRESETS.length];
  const install = installCommand(slug);
  const installByUrl = installCommand(slug, "pnpm", { url: true });

  const edit = (value: string) => {
    setText(value);
    const parsed = parseDiagram(value, ICON_NAMES);
    if (parsed.ok) {
      setData(parsed.data);
      setError(null);
    } else setError(parsed.error);
  };
  const reset = () => edit(json(preset.data));

  // The SVG on screen (wide or tall, whichever is shown), as a still image.
  const svg = () => {
    const shown = [...(stage.current?.querySelectorAll<SVGSVGElement>("svg[data-layout]") ?? [])].find((s) => s.getClientRects().length > 0);
    return shown ? snapshotSvg(shown, data.title) : "";
  };
  const announce = (message: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(message), 50);
  };

  return (
    <DgShell
      summary={DIAGRAM_FAMILY_LABELS[preset.family]}
      side={
        <ul className="grid gap-px" aria-label="Familles">
          <li>
            <Link href="/diagrammes" className={ROW}>
              <span className="flex-1">Toutes</span>
              <span className="font-mono text-[11px] text-muted-foreground">{PRESETS.length}</span>
            </Link>
          </li>
          {familyCounts(PRESETS).map(({ family, count }) => (
            <li key={family}>
              <Link
                href={`/diagrammes?famille=${family}`}
                data-testid={`dg-family-${family}`}
                className={cn(ROW, family === preset.family && "font-medium text-foreground")}
              >
                <span className="min-w-0 flex-1 truncate">{DIAGRAM_FAMILY_LABELS[family]}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{count}</span>
              </Link>
              {family === preset.family && (
                <ul className="mt-px mb-1 grid gap-px pl-3" aria-label={`Diagrammes : ${DIAGRAM_FAMILY_LABELS[family]}`}>
                  {sameFamily.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/diagrammes/${p.slug}`}
                        aria-current={p.slug === slug ? "page" : undefined}
                        className={cn(ROW, "text-[13px] aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground")}
                      >
                        <span className="truncate">{p.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      }
    >
      <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">{preset.title}</h1>
      <p className="mt-1.5 max-w-[680px] text-muted-foreground">{preset.description}</p>

      <section aria-label="Aperçu" className="mt-5 rounded-xl bg-surface-1 p-3 sm:p-5" ref={stage} data-testid="dg-stage">
        <Diagram data={data} icons={ALL_ICONS} controls className="w-full" />
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section aria-labelledby="dg-data" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 id="dg-data" className="text-sm font-semibold">
              Données
            </h2>
            <Button variant="soft" size="sm" className="text-xs" onClick={reset} disabled={!edited}>
              Réinitialiser
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Modifie le JSON : le diagramme suit en direct. Positions en cases de grille, <code className="font-mono">[colonne, ligne]</code>.
          </p>
          <div
            tabIndex={0}
            role="region"
            aria-label="Éditeur des données"
            className="max-h-[440px] overflow-auto rounded-lg bg-surface-1 text-[12px] outline-none focus-visible:ring-2 focus-visible:ring-ring [&_.cm-editor]:!max-h-none [&_.cm-scroller]:!overflow-visible"
          >
            <React.Suspense fallback={<pre className="max-h-[440px] overflow-auto p-3 font-mono">{text}</pre>}>
              <CodeEditor value={text} onChange={edit} label="Données du diagramme (JSON)" />
            </React.Suspense>
          </div>
          <p role="status" data-testid="dg-error" className={cn("min-h-5 text-xs", error ? "text-destructive" : "text-muted-foreground")}>
            {error ?? (edited ? "Données modifiées : l'aperçu et le code copié suivent." : "")}
          </p>
        </section>

        <section aria-labelledby="dg-use" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3">
          <h2 id="dg-use" className="text-sm font-semibold">
            Utiliser
          </h2>
          <div className="grid grid-cols-2 gap-1.5">
            <CopyAction label="Copier React" text={() => reactSnippet(slug, data)} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
            <CopyAction label="Copier le SVG" text={svg} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
          </div>
          <p className="sr-only" aria-live="polite">
            {status}
          </p>
          <p className="text-xs font-medium text-muted-foreground">Installer la version animée</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="dg-install">
              {install}
            </code>
            <CopyButton text={install} label="Copier la commande" />
          </div>
          <p className="text-xs text-muted-foreground">Sans déclarer le registre, par l&apos;adresse de l&apos;élément :</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="dg-install-url">
              {installByUrl}
            </code>
            <CopyButton text={installByUrl} label="Copier la commande par URL" />
          </div>
          <pre tabIndex={0} aria-label="Utilisation" className="overflow-x-auto rounded-md bg-surface-2 p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono text-[11px] leading-relaxed text-muted-foreground">{usageSnippet(slug)}</pre>
        </section>
      </div>

      <nav aria-label="Autres diagrammes" className="mt-8 flex justify-between gap-3 text-sm">
        <Link href={`/diagrammes/${prev.slug}`} className="rounded-md bg-surface-1 px-3 py-2 text-muted-foreground hover:text-foreground">
          ← {prev.title}
        </Link>
        <Link href={`/diagrammes/${next.slug}`} className="rounded-md bg-surface-1 px-3 py-2 text-right text-muted-foreground hover:text-foreground">
          {next.title} →
        </Link>
      </nav>
    </DgShell>
  );
}

/** A copy button whose label says what it copies, and « Copié » for a moment after. */
function CopyAction({ label, text, onFail }: { label: string; text: () => string; onFail: () => void }) {
  const [done, setDone] = React.useState(false);
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <Button
      variant="soft"
      size="sm"
      className="justify-start text-xs"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text());
          setDone(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setDone(false), 1600);
        } catch {
          onFail();
        }
      }}
    >
      <span aria-live="polite">{done ? "Copié" : label}</span>
    </Button>
  );
}

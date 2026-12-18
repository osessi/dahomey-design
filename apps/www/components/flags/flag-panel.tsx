"use client";

import { useMemo, useState } from "react";
import { Action, download, downloadPng, InstallBlock, RelatedStrip, SidePanel, useCopy } from "@/components/collections/panel-kit";
import { nearest } from "@/lib/collections/related";
import { Icon as SiteIcon } from "@/components/site/icons";
import { drawingOf, flagInstallCommand, flagItemName, flagUsage } from "@/lib/flags/export";
import { flagSvgPath, type FlagEntry, type FlagFile, type FlagIndex } from "@/lib/flags/types";
import { SITE_URL } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { FLAG_SHAPES, flagSvg, type FlagData, type FlagShape } from "@/registry/dahomey/ui/flag";
import { SHAPE_LABELS } from "./flag-filters";
import { FlagPicture, fileFor } from "./flag-picture";

const link = "underline decoration-border underline-offset-2 hover:decoration-foreground";

const SOURCE_FILES: Record<FlagFile, string> = { rect: "4:3", square: "1:1", circle: "cercle" };

/** The flag with its real drawings (the cleaned files), for copies and downloads. */
async function fullFlag(entry: FlagEntry): Promise<FlagData> {
  const data: FlagData = { id: entry.id, name: entry.fr, en: entry.en };
  await Promise.all(
    (Object.keys(entry.shapes) as FlagFile[]).map(async (file) => {
      const response = await fetch(flagSvgPath(file, entry.id));
      if (!response.ok) throw new Error(`${entry.id} ${file}: ${response.status}`);
      data[file] = drawingOf((await response.text()).trim());
    }),
  );
  return data;
}

async function reactSource(id: string): Promise<string> {
  const response = await fetch(`/r/${flagItemName(id)}.json`);
  if (!response.ok) throw new Error(`${id}: ${response.status}`);
  const item = (await response.json()) as { files: { content: string }[] };
  return item.files[0].content;
}

/** Side panel of a flag: its shapes, codes, place, sources and licences; copy, download, install. */
export function FlagPanel({
  index,
  entry,
  shape: pageShape,
  onPick,
  onClose,
}: {
  index: FlagIndex;
  entry: FlagEntry;
  shape: FlagShape;
  /** Opens another flag (a neighbour of the same kind and region) in this panel. */
  onPick?: (id: string) => void;
  onClose: () => void;
}) {
  const { copied, failed, copy } = useCopy();
  const [byUrl, setByUrl] = useState(false);
  const [shape, setShape] = useState<FlagShape>(pageShape);
  const [forId, setForId] = useState(entry.id);
  // A new flag opens in the page's shape.
  if (forId !== entry.id) {
    setForId(entry.id);
    setShape(pageShape);
  }
  const command = flagInstallCommand(entry.id, { url: byUrl });
  const parent = entry.parent ? index.flags.find((f) => f.id === entry.parent) : undefined;
  const kind = index.kinds.find((k) => k.id === entry.kind);
  const continent = index.continents.find((c) => c.id === entry.continent);
  const region = entry.region ? index.regions.find((r) => r.id === entry.region) : undefined;
  // Flags of the same kind and region (or continent), around it in the catalogue's order.
  const related = useMemo(
    () => nearest(index.flags.filter((f) => f.kind === entry.kind && (entry.region ? f.region === entry.region : f.continent === entry.continent)), entry, 8),
    [index, entry],
  );
  const svg = () => fullFlag(entry).then((data) => flagSvg(data, shape));
  const file = fileFor(entry, shape).file;
  const sources = new Map<string, FlagFile[]>();
  for (const [f, s] of Object.entries(entry.shapes) as [FlagFile, string][]) sources.set(s, [...(sources.get(s) ?? []), f]);

  return (
    <SidePanel label={`Drapeau ${entry.fr}`} title={entry.fr} subtitle={`${entry.en} · ${flagItemName(entry.id)}`} testId="flag-panel" onClose={onClose} focusKey={entry.id}>
      <div className="mt-4 grid min-h-[176px] place-items-center rounded-xl bg-surface-1 p-4" data-testid="flag-preview">
        <FlagPicture entry={entry} shape={shape} height={shape === "rect" || shape === "wave" ? 120 : 132} alt={`Drapeau ${entry.fr}`} />
      </div>
      <div role="group" aria-label="Forme" className="mt-2 grid grid-cols-5 gap-1">
        {FLAG_SHAPES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === shape}
            onClick={() => setShape(s)}
            title={SHAPE_LABELS[s]}
            className={cn(
              "grid place-items-center gap-1 rounded-lg py-2 text-[11px] text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              s === shape ? "dahomey-silver bg-surface-2 text-foreground" : "bg-surface-1 hover:bg-surface-2",
            )}
          >
            <FlagPicture entry={entry} shape={s} height={18} />
            {SHAPE_LABELS[s]}
          </button>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[13px]" data-testid="flag-facts">
        {entry.alpha2 && (
          <>
            <dt className="text-[var(--faint)]">ISO alpha-2</dt>
            <dd className="font-mono">{entry.alpha2}</dd>
          </>
        )}
        {entry.alpha3 && (
          <>
            <dt className="text-[var(--faint)]">ISO alpha-3</dt>
            <dd className="font-mono">{entry.alpha3}</dd>
            <dt className="text-[var(--faint)]">ISO numérique</dt>
            <dd className="font-mono">{entry.numeric}</dd>
          </>
        )}
        <dt className="text-[var(--faint)]">Code</dt>
        <dd className="font-mono">{entry.id}</dd>
        {kind && (
          <>
            <dt className="text-[var(--faint)]">Type</dt>
            <dd>{kind.fr}</dd>
          </>
        )}
        {parent && (
          <>
            <dt className="text-[var(--faint)]">Pays</dt>
            <dd>{parent.fr}</dd>
          </>
        )}
        {continent && (
          <>
            <dt className="text-[var(--faint)]">Continent</dt>
            <dd>
              {continent.fr}
              {region ? ` · ${region.fr}` : ""}
            </dd>
          </>
        )}
        <dt className="text-[var(--faint)]">Dessins</dt>
        <dd className="grid gap-0.5" data-testid="flag-sources">
          {[...sources].map(([id, files]) => {
            const source = index.sources.find((s) => s.id === id);
            if (!source) return null;
            const what = files.map((f) => SOURCE_FILES[f]).join(", ");
            if (id === "commons" && entry.commons) {
              return (
                <span key={id}>
                  {what} :{" "}
                  <a href={entry.commons.page} target="_blank" rel="noreferrer" className={link}>
                    Wikimedia Commons
                  </a>{" "}
                  <span className="text-muted-foreground">
                    (domaine public{entry.commons.author ? `, ${entry.commons.author}` : ""})
                  </span>
                </span>
              );
            }
            return (
              <span key={id}>
                {what} :{" "}
                {id === "dahomey" ? (
                  "dessiné pour Dahomey Design"
                ) : (
                  <a href={source.url} target="_blank" rel="noreferrer" className={link}>
                    {source.name}
                  </a>
                )}{" "}
                <span className="text-muted-foreground">({source.license})</span>
              </span>
            );
          })}
        </dd>
      </dl>
      {!entry.shapes.rect && (
        <p className="mt-3 rounded-lg bg-surface-1 px-3 py-2 text-xs text-muted-foreground">
          Aucun dessin libre de ce drapeau en 4:3 : il s&apos;affiche dans son format carré.
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Action testId="copy-svg" done={copied === "svg"} onClick={() => copy("svg", svg())}>
          <SiteIcon name="copy" className="size-3.5" />
          {copied === "svg" ? "Copié" : "Copier le SVG"}
        </Action>
        <Action testId="copy-react" done={copied === "react"} onClick={() => copy("react", reactSource(entry.id))}>
          <SiteIcon name="copy" className="size-3.5" />
          {copied === "react" ? "Copié" : "Copier en React"}
        </Action>
        <Action testId="copy-url" done={copied === "url"} onClick={() => copy("url", `${SITE_URL}${flagSvgPath(file, entry.id)}`)}>
          <SiteIcon name="copy" className="size-3.5" />
          {copied === "url" ? "Copié" : "Copier l'URL"}
        </Action>
        <Action onClick={() => void svg().then((text) => download(`${entry.id}-${shape}.svg`, new Blob([text], { type: "image/svg+xml" })))}>
          <SiteIcon name="arrow" className="size-3.5 rotate-90" />
          SVG
        </Action>
        <Action onClick={() => void fullFlag(entry).then((data) => downloadPng(`${entry.id}-${shape}.png`, flagSvg(data, shape === "wave" ? "rect" : shape), 512))}>
          <SiteIcon name="arrow" className="size-3.5 rotate-90" />
          PNG 512 px
        </Action>
      </div>
      {failed && (
        <p role="status" className="mt-2 text-xs text-muted-foreground">
          Copie impossible : le presse-papiers est refusé.
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        L&apos;URL est celle du fichier {SOURCE_FILES[file]} hébergé ; le SVG copié suit la forme choisie
        {shape === "wave" ? ", animation comprise" : ""}.
      </p>

      <InstallBlock
        command={command}
        byUrl={byUrl}
        onByUrl={setByUrl}
        copied={copied === "cmd"}
        onCopy={() => copy("cmd", command)}
        usage={flagUsage(entry.id, shape)}
        note={
          <>
            Le drapeau s&apos;installe avec le composant <code className="font-mono">Flag</code> : cinq formes, et
            l&apos;ondulation reste immobile si le système demande moins d&apos;animations.
          </>
        }
      />
      {onPick && (
        <RelatedStrip
          title={region ? "Dans la même région" : "Dans le même ensemble"}
          testId="flag-related"
          onPick={onPick}
          items={related.map((f) => ({ key: f.id, label: f.fr, picture: <FlagPicture entry={f} shape="rect" height={24} /> }))}
        />
      )}
    </SidePanel>
  );
}

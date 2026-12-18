"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/site/copy-button";
import { currentPalette, downloadPng, downloadSvg, installCommand, usageSnippet } from "@/lib/isometric/export";
import { Button } from "@/registry/dahomey/ui/button";
import { toReact, toSvg } from "@/registry/dahomey/ui/isometric/engine";
import { Isometric } from "@/registry/dahomey/ui/isometric/isometric";
import { ISO_CATEGORY_LABELS, ISO_STYLE_LABELS, type Figure } from "@/registry/dahomey/ui/isometric/types";
import type { Look } from "./iso-dock";

/** A figure's page body: a large live preview, the copy and download actions, the install command. */
export function IsoItemBody({ figure, look }: { figure: Figure; look: Look }) {
  const [status, setStatus] = useState("");
  const options = { style: look.variant, strokeWidth: look.strokeWidth, mirror: look.mirror };
  const palette = () => currentPalette(look.color ?? undefined);
  const svg = () => toSvg(figure, palette(), options);
  const install = installCommand(figure);
  const installByUrl = installCommand(figure, "pnpm", { url: true });
  // Cleared first, so the same message is announced again on a second click.
  const announce = (text: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(text), 50);
  };

  return (
    <article className="grid overflow-hidden rounded-2xl bg-[var(--panel)] md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]" data-testid="iso-item">
      <div className="bg-surface-1 p-3" data-testid="iso-item-preview">
        <Isometric
          figure={figure}
          variant={look.variant}
          strokeWidth={look.strokeWidth}
          color={look.color ?? undefined}
          mirror={look.mirror}
          className="aspect-[5/4] w-full"
        />
      </div>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 p-5">
        <div>
          <p className="text-xs text-muted-foreground">
            {ISO_CATEGORY_LABELS[figure.category]} · {ISO_STYLE_LABELS[look.variant]} · {figure.pro ? "Pro" : "Libre"}
          </p>
          <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.03em]">{figure.title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{figure.description}</p>
          <ul className="mt-3 flex flex-wrap gap-1" aria-label="Mots-clés">
            {figure.tags.map((t) => (
              <li key={t} className="rounded-[5px] bg-surface-2 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <CopyAction label="Copier le SVG" text={svg} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
          <CopyAction label="Copier React" text={() => toReact(figure, options)} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
          <Button variant="soft" size="sm" className="justify-start text-xs" onClick={() => (downloadSvg(svg(), figure.slug), announce("SVG téléchargé"))}>
            Télécharger SVG
          </Button>
          <Button
            variant="soft"
            size="sm"
            className="justify-start text-xs"
            onClick={() => {
              const pal = palette();
              downloadPng(toSvg(figure, pal, options), figure.slug, pal.paper).then(
                (saved) => announce(saved ? "PNG téléchargé" : "Échec du PNG"),
                () => announce("Échec du PNG"),
              );
            }}
          >
            Télécharger PNG
          </Button>
        </div>
        <p className="sr-only" aria-live="polite">
          {status}
        </p>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Installer la version animée</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="iso-install">
              {install}
            </code>
            <CopyButton text={install} label="Copier la commande" />
          </div>
          <p className="text-xs text-muted-foreground">Sans déclarer le registre, par l&apos;adresse de l&apos;élément :</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="iso-install-url">
              {installByUrl}
            </code>
            <CopyButton text={installByUrl} label="Copier la commande par URL" />
          </div>
          <pre tabIndex={0} aria-label="Utilisation" className="overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {usageSnippet(figure, look.variant)}
          </pre>
        </div>
      </div>
    </article>
  );
}

/** A copy button whose label says what it copies, and « Copié » for a moment after. */
function CopyAction({ label, text, onFail }: { label: string; text: () => string; onFail: () => void }) {
  const [done, setDone] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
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

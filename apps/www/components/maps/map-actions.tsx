"use client";

import * as React from "react";
import { CopyButton } from "@/components/site/copy-button";
import { downloadPng, downloadSvg, mapInstallCommand, mapUsage, pageBackground, svgSnapshot } from "@/lib/maps/export";
import { Button } from "@/registry/dahomey/ui/button";

/** Copy and download a drawn map, and install it. `frame` holds the drawn <Map>. */
export function MapActions({ id, name, frame }: { id: string; name: string; frame: React.RefObject<HTMLElement | null> }) {
  const [status, setStatus] = React.useState("");
  // Cleared first, so the same message is announced again on a second click.
  const announce = (text: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(text), 50);
  };
  const svg = () => {
    const el = frame.current?.querySelector<SVGSVGElement>('[data-slot="map"] svg');
    if (!el) throw new Error("no map");
    return svgSnapshot(el);
  };
  const install = mapInstallCommand(id);
  const installByUrl = mapInstallCommand(id, { url: true });
  const file = `carte-${id}`;

  return (
    <div className="@container grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <div className="grid grid-cols-2 gap-1.5 @lg:grid-cols-4">
        <CopyAction label="Copier le SVG" text={svg} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
        <CopyAction label="Copier React" text={() => mapUsage(id, name)} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
        <Button variant="soft" size="sm" className="justify-start text-xs" onClick={() => (downloadSvg(svg(), file), announce("SVG téléchargé"))}>
          Télécharger SVG
        </Button>
        <Button
          variant="soft"
          size="sm"
          className="justify-start text-xs"
          onClick={() =>
            downloadPng(svg(), file, pageBackground()).then(
              (saved) => announce(saved ? "PNG téléchargé" : "Échec du PNG"),
              () => announce("Échec du PNG"),
            )
          }
        >
          Télécharger PNG
        </Button>
      </div>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
        <p className="text-xs font-medium text-muted-foreground">Installer la carte et le composant</p>
        <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="map-install">
            {install}
          </code>
          <CopyButton text={install} label="Copier la commande" />
        </div>
        <p className="text-xs text-muted-foreground">Sans déclarer le registre, par l&apos;adresse des éléments :</p>
        <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="map-install-url">
            {installByUrl}
          </code>
          <CopyButton text={installByUrl} label="Copier la commande par URL" />
        </div>
        <pre tabIndex={0} className="overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {mapUsage(id, name)}
        </pre>
      </div>
    </div>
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

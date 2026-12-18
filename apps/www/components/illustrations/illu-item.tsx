"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/site/copy-button";
import { downloadPng, downloadSvg, fetchIlluSvg, shownSvg } from "@/lib/illustrations/client";
import { illuInstallCommand, illuModuleSource, illuUsage } from "@/lib/illustrations/export";
import { ILLU_SUBJECT_LABELS, LIBRARIES, type IlluIndexEntry } from "@/lib/illustrations/types";
import { Button } from "@/registry/dahomey/ui/button";
import { IlluArt } from "./illu-art";

/** An illustration's page body: a large preview, copy and download actions, the install command and the credit. */
export function IlluItemBody({ entry, themed }: { entry: IlluIndexEntry; themed: boolean }) {
  const [status, setStatus] = useState("");
  const lib = LIBRARIES[entry.lib];
  const install = illuInstallCommand(entry);
  const installByUrl = illuInstallCommand(entry, { url: true });
  const recolor = themed && !!entry.accents?.length;
  // Cleared first, so the same message is announced again on a second click.
  const announce = (text: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(text), 50);
  };
  const svg = async () => shownSvg(entry, await fetchIlluSvg(entry.file), recolor);
  const fail = () => announce("Échec : le fichier n'a pas pu être lu");

  return (
    <article className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl bg-[var(--panel)] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" data-testid="illu-item">
      <div className="relative aspect-[4/3] illu-paper md:aspect-auto md:min-h-[480px]" data-testid="illu-item-preview">
        <IlluArt entry={entry} themed={themed} lazy={false} className="absolute inset-6 size-[calc(100%-3rem)]" />
      </div>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 p-5">
        <div>
          <p className="text-xs text-muted-foreground">
            {lib.name} · {ILLU_SUBJECT_LABELS[entry.subject]} · {lib.licence}
          </p>
          <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.03em]">{entry.title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Dessin de {lib.author}, tiré de{" "}
            <a href={lib.homepage} target="_blank" rel="noreferrer" className="text-foreground underline underline-offset-4">
              {lib.name}
            </a>
            , tel quel{recolor ? ", accent aux couleurs du thème" : ""}.
          </p>
          <ul className="mt-3 flex flex-wrap gap-1" aria-label="Mots-clés">
            {entry.tags.map((t) => (
              <li key={t} className="rounded-[5px] bg-surface-2 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <CopyAction label="Copier le SVG" text={svg} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
          <CopyAction
            label="Copier React"
            text={async () => illuModuleSource(entry, await fetchIlluSvg(entry.file))}
            onFail={() => announce("Copie impossible : le presse-papiers est refusé")}
          />
          <Button
            variant="soft"
            size="sm"
            className="justify-start text-xs"
            onClick={() => svg().then((s) => (downloadSvg(s, entry.file), announce("SVG téléchargé")), fail)}
          >
            Télécharger SVG
          </Button>
          <Button
            variant="soft"
            size="sm"
            className="justify-start text-xs"
            onClick={() =>
              svg()
                .then((s) => downloadPng(s, entry.file, entry.ratio))
                .then((saved) => announce(saved ? "PNG téléchargé" : "Échec du PNG"), () => announce("Échec du PNG"))
            }
          >
            Télécharger PNG
          </Button>
        </div>
        <p className="sr-only" aria-live="polite">
          {status}
        </p>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Installer le composant React</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="illu-install">
              {install}
            </code>
            <CopyButton text={install} label="Copier la commande" />
          </div>
          <p className="text-xs text-muted-foreground">Sans déclarer le registre, par l&apos;adresse de l&apos;élément :</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="illu-install-url">
              {installByUrl}
            </code>
            <CopyButton text={installByUrl} label="Copier la commande par URL" />
          </div>
          <pre tabIndex={0} aria-label="Utilisation" className="overflow-x-auto rounded-md bg-surface-2 p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono text-[11px] leading-relaxed text-muted-foreground">{illuUsage(entry)}</pre>
        </div>
      </div>
    </article>
  );
}

/** A copy button whose label says what it copies, and « Copié » for a moment after. */
function CopyAction({ label, text, onFail }: { label: string; text: () => Promise<string>; onFail: () => void }) {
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
          // Safari needs the write to start within the click: hand it a promise of the text when it can.
          const pending = text();
          if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
            await navigator.clipboard
              .write([new ClipboardItem({ "text/plain": pending.then((t) => new Blob([t], { type: "text/plain" })) })])
              .catch(async () => navigator.clipboard.writeText(await pending));
          } else await navigator.clipboard.writeText(await pending);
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

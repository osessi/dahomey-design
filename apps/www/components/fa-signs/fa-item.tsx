"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { faHref } from "@/lib/item-pages/hrefs";
import { CopyButton } from "@/components/site/copy-button";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { type Du, type DuReading, readDu, signFromDu, signToPattern } from "@/lib/fa";
import { columnText, describeDu } from "@/lib/fa-signs/catalogue";
import { downloadPng, downloadSvg, faInstallCommand, slugOf, toReact, usageSnippet } from "@/lib/fa-signs/export";
import { Button } from "@/registry/dahomey/ui/button";
import { FaSign, faSignToSvg } from "@/registry/dahomey/ui/fa-sign";

/** A colour as #rrggbb, through a canvas (browser only). */
function toHex(value: string, fallback: string): string {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx || !value.trim()) return fallback;
  ctx.fillStyle = fallback;
  ctx.fillStyle = value.trim();
  const out = String(ctx.fillStyle);
  return out.startsWith("#") ? out : fallback;
}

function themeColours() {
  const css = getComputedStyle(document.documentElement);
  return {
    ink: toHex(css.getPropertyValue("--primary"), "#c4521a"),
    paper: toHex(css.getPropertyValue("--background"), "#0d0e0b"),
  };
}

/** One sign's page body: drawn large, its two components, its names, copy and download, the install command. */
export function FaItemBody({ sign }: { sign: DuReading }) {
  const [status, setStatus] = useState("");
  const install = faInstallCommand();
  const installByUrl = faInstallCommand({ url: true });
  const svg = () => faSignToSvg(sign.marks, { color: themeColours().ink, title: sign.name });
  const announce = (text: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(text), 50);
  };
  const fail = () => announce("Copie impossible : le presse-papiers est refusé");

  return (
    <article className="grid overflow-hidden rounded-2xl bg-[var(--panel)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" data-testid="fa-item">
      <div className="grid content-center justify-items-center gap-5 bg-surface-1 px-6 py-10">
        <FaSign sign={sign.marks} size={260} label={sign.name} className="max-w-full text-primary" data-testid="fa-item-sign" />
        <dl className="grid w-full max-w-[260px] grid-cols-2 gap-2 text-center">
          <Component side="Gauche" du={sign.left} current={sign.principal} />
          <Component side="Droite, lue en premier" du={sign.right} current={sign.principal} />
        </dl>
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 p-5">
        <div>
          <p className="text-xs text-muted-foreground">
            {sign.principal ? `Signe principal · ${sign.right.rank} sur 16` : "Signe dérivé"} · tracé {signToPattern(sign.marks)}
          </p>
          <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.03em]">{sign.name}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {sign.principal
              ? describeDu(sign.right)
              : `Colonne de droite ${sign.right.fon} (${columnText(sign.right)}), colonne de gauche ${sign.left.fon} (${columnText(sign.left)}). Le nom suit la lecture de droite à gauche.`}
          </p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs" data-testid="fa-names">
            <dt className="text-muted-foreground">Fon</dt>
            <dd>{sign.principal ? `${sign.name} (aussi écrit ${sign.right.fon}-Méji)` : sign.name}</dd>
            <dt className="text-muted-foreground">Yoruba</dt>
            <dd>{sign.principal ? `${sign.right.yoruba} Meji${sign.right.rank === 1 ? " (Eji Ogbe)" : ""}` : `${sign.right.yoruba} à droite, ${sign.left.yoruba} à gauche`}</dd>
            {(sign.right.variants.length > 0 || sign.left.variants.length > 0) && (
              <>
                <dt className="text-muted-foreground">Graphies</dt>
                <dd>
                  {[...new Set([sign.right, sign.left])]
                    .filter((d) => d.variants.length)
                    .map((d) => `${d.fon} : ${d.variants.join(", ")}`)
                    .join(" · ")}
                </dd>
              </>
            )}
            <dt className="text-muted-foreground">Index</dt>
            <dd className="font-mono">{sign.index}</dd>
          </dl>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <CopyAction label="Copier le SVG" text={svg} onDone={() => announce("SVG copié")} onFail={fail} />
          <CopyAction label="Copier React" text={() => toReact(sign)} onDone={() => announce("Composant React copié")} onFail={fail} />
          <Button variant="soft" size="sm" className="justify-start text-xs" onClick={() => (downloadSvg(svg(), slugOf(sign)), announce("SVG téléchargé"))}>
            Télécharger SVG
          </Button>
          <Button
            variant="soft"
            size="sm"
            className="justify-start text-xs"
            onClick={() => {
              const { ink, paper } = themeColours();
              downloadPng(sign, ink, paper).then(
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
          <p className="text-xs font-medium text-muted-foreground">Installer les 256 signes</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="fa-install">
              {install}
            </code>
            <CopyButton text={install} label="Copier la commande" />
          </div>
          <p className="text-xs text-muted-foreground">Sans déclarer le registre, par l&apos;adresse de l&apos;élément :</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="fa-install-url">
              {installByUrl}
            </code>
            <CopyButton text={installByUrl} label="Copier la commande par URL" />
          </div>
          <pre tabIndex={0} aria-label="Utilisation" className="overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="fa-usage">
            {usageSnippet(sign)}
          </pre>
        </div>
      </div>
    </article>
  );
}

/** One column of the sign, shown as its principal sign; a link to that sign's page. */
function Component({ side, du, current }: { side: string; du: Du; current: boolean }) {
  const body = (
    <>
      <FaSign sign={signFromDu(du, du)} size={30} className="pointer-events-none" />
      <span className="font-medium">
        <span className="sr-only">{side} : </span>
        {du.fon}
      </span>
      <span className="text-[10px] text-muted-foreground">{du.yoruba}</span>
    </>
  );
  const box = "grid w-full justify-items-center gap-1.5 rounded-lg bg-surface-2 px-2 py-2.5 text-xs";
  return (
    <div className="grid gap-1">
      <dt className="text-[10px] text-muted-foreground">{side}</dt>
      <dd>
        {current ? (
          <span className={box}>{body}</span>
        ) : (
          <Link
            href={faHref(readDu(signFromDu(du, du)).name)}
            className={`${box} outline-none transition-colors hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none`}
          >
            {body}
          </Link>
        )}
      </dd>
    </div>
  );
}

/** A copy button that says what it copies, then the rosette and « Copié » for a moment. */
function CopyAction({ label, text, onDone, onFail }: { label: string; text: () => string; onDone: () => void; onFail: () => void }) {
  const [done, setDone] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <Button
      variant="soft"
      size="sm"
      className="justify-start gap-1.5 text-xs"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text());
          setDone(true);
          onDone();
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setDone(false), 1600);
        } catch {
          onFail();
        }
      }}
    >
      {done && <VerifiedBadge size={14} />}
      <span>{done ? "Copié" : label}</span>
    </Button>
  );
}

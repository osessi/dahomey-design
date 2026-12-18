"use client";

import { useEffect, useRef, useState } from "react";
import { Segmented } from "@/components/home/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { FAMILY_LABELS, formatBytes, modelPicture, modelSrc, type ModelEntry } from "@/lib/model-3d/catalog";
import { installCommand, PNG_SIZES, save, usageSnippet } from "@/lib/model-3d/export";
import { Button, buttonVariants } from "@/registry/dahomey/ui/button";
import { cssColor, Model3D, renderModel3DPng } from "@/registry/dahomey/ui/model-3d/model-3d";
import type { Model3DPreset } from "@/registry/dahomey/ui/model-3d/motion";

export const PRESET_OPTIONS: { value: Model3DPreset; label: string }[] = [
  { value: "auto", label: "Original" },
  { value: "matte", label: "Mat" },
  { value: "glossy", label: "Brillant" },
  { value: "glass", label: "Verre" },
  { value: "silver", label: "Argent" },
  { value: "clay", label: "Argile" },
];

/** A model's page body: a large live view, the material looks, the downloads, the React code and the install command. */
export function ModelItemBody({ model, preset, onPreset }: { model: ModelEntry; preset: Model3DPreset; onPreset: (preset: Model3DPreset) => void }) {
  const [status, setStatus] = useState("");
  const announce = (text: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(text), 50);
  };
  const install = installCommand(model.slug);
  const installByUrl = installCommand(model.slug, "pnpm", { url: true });
  const usage = usageSnippet(model.slug, preset);

  const png = async (size: number) => {
    const el = document.documentElement;
    const blob = await renderModel3DPng(
      {
        src: modelSrc(model.slug),
        preset,
        colors: { primary: cssColor("var(--primary)", el), brand2: cssColor("var(--brand-2)", el), brand3: cssColor("var(--brand-3)", el) },
      },
      size,
    ).catch(() => null);
    if (blob) {
      save(blob, `${model.slug}-${size}.png`);
      return announce(`PNG ${size} px téléchargé`);
    }
    // Without WebGL: the studio picture, in the default theme.
    const picture = await fetch(modelPicture(model.slug, true)).then((r) => (r.ok ? r.blob() : null), () => null);
    if (!picture) return announce("Échec du PNG");
    save(picture, `${model.slug}-1024.png`);
    announce("WebGL indisponible : image 1024 px du thème par défaut téléchargée");
  };

  return (
    <article className="grid overflow-hidden rounded-2xl bg-[var(--panel)] md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" data-testid="m3d-item">
      <div className="grid place-items-center bg-surface-1 p-3">
        <Model3D
          src={modelSrc(model.slug)}
          fallbackSrc={modelPicture(model.slug, true)}
          preset={preset}
          label={`${model.title}, objet 3D : glisser ou flèches pour tourner`}
          size="100%"
          priority
          className="aspect-square max-w-[560px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          data-testid="m3d-preview"
        />
      </div>
      <div className="grid min-w-0 content-start gap-4 p-5">
        <div>
          <p className="text-xs text-muted-foreground">
            {FAMILY_LABELS[model.family]} · {model.triangles.toLocaleString("fr-FR")} triangles · {formatBytes(model.bytes)}
          </p>
          <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.03em]">{model.title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{model.description}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Au survol : <span className="text-foreground">{model.hover.toLowerCase()}</span>
          </p>
        </div>

        <div className="grid gap-1.5">
          <p className="text-xs font-medium text-muted-foreground" id="m3d-preset-title">
            Matière
          </p>
          <Segmented label="Matière de l'objet" options={PRESET_OPTIONS} value={preset} onChange={onPreset} className="w-full flex-wrap" />
        </div>

        <div className="grid gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Télécharger</p>
          <div className="grid grid-cols-4 gap-1.5">
            <a href={modelSrc(model.slug)} download={`${model.slug}.glb`} className={buttonVariants({ variant: "soft", size: "sm", className: "text-xs" })} data-testid="m3d-glb">
              .glb
            </a>
            {PNG_SIZES.map((size) => (
              <Button key={size} variant="soft" size="sm" className="text-xs" onClick={() => png(size)} data-testid={`m3d-png-${size}`}>
                PNG {size}
              </Button>
            ))}
          </div>
          <p className="text-[11px] text-(--faint)">Les PNG sont rendus depuis la scène, dans la matière et les couleurs choisies, sur fond transparent.</p>
        </div>
        <CopyAction label="Copier le code React" text={usage} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
        <p className="sr-only" aria-live="polite">
          {status}
        </p>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Installer l&apos;objet (et le moteur three.js)</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="m3d-install">
              {install}
            </code>
            <CopyButton text={install} label="Copier la commande" />
          </div>
          <p className="text-xs text-muted-foreground">Sans déclarer le registre, par l&apos;adresse de l&apos;élément :</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="m3d-install-url">
              {installByUrl}
            </code>
            <CopyButton text={installByUrl} label="Copier la commande par URL" />
          </div>
          <pre
            tabIndex={0}
            aria-label="Code React de l'objet"
            className="overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-testid="m3d-usage"
          >
            {usage}
          </pre>
        </div>
      </div>
    </article>
  );
}

/** A copy button whose label says what it copies, and « Copié » for a moment after. */
function CopyAction({ label, text, onFail }: { label: string; text: string; onFail: () => void }) {
  const [done, setDone] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <Button
      variant="soft"
      size="sm"
      className="text-xs"
      data-testid="m3d-copy-react"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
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

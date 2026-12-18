"use client";

import { useCopy } from "@/components/collections/panel-kit";
import { CopyButton } from "@/components/site/copy-button";
import { ItemFrame } from "@/components/site/item-frame";
import { Link } from "@/i18n/navigation";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import { SETUP_HREF } from "@/lib/site/install";
import { soundInstallCommand, soundUsage } from "@/lib/sounds/export";
import type { SoundEntry, SoundPack } from "@/lib/sounds/types";
import { SoundProvider } from "@/registry/dahomey/ui/sound/sound-provider";
import { formatDuration, formatSize, SoundCard } from "./sound-card";
import { useCatalogPlayer } from "./use-catalog-player";

export type SoundItemProps = { sound: SoundEntry; category: string; pack: SoundPack; source: { name: string; repo: string; license: string } };

function Command({ text, label, testId }: { text: string; label: string; testId: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-surface-2 py-1 pr-1 pl-3">
      <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid={testId}>
        {text}
      </code>
      <CopyButton text={text} label={label} compact />
    </div>
  );
}

/** One sound's page: played large, its details and credit, how to install and play it, then its category. */
export function SoundItemView({ around, ...props }: SoundItemProps & { around: ItemPageNeighbours }) {
  return (
    <SoundProvider storageKey="dahomey-sons" defaultVolume={0.8}>
      <ItemFrame catalogue={{ href: "/sons", label: "Sons" }} around={around}>
        <Body {...props} />
      </ItemFrame>
    </SoundProvider>
  );
}

function Body({ sound, category, pack, source }: SoundItemProps) {
  const player = useCatalogPlayer();
  const { copied, copy } = useCopy();
  const usage = soundUsage(sound.slug);
  return (
    <>
      <header className="mb-5 max-w-[760px]">
        <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.03em]">{sound.title}</h1>
        <p className="mt-1.5 text-muted-foreground">
          {sound.desc ? `${sound.desc.trim().replace(/\.+$/, "")}. ` : ""}Un son libre (CC0) de la catégorie {category.toLowerCase()}, à écouter, télécharger en MP3 ou installer
          avec useSound.
        </p>
      </header>

      <section aria-label="Écouter" className="rounded-2xl bg-[var(--panel)] p-3 sm:p-4 [&_[data-testid=sound-waveform]]:h-28" data-testid="sound-item-player">
        <SoundCard sound={sound} category={category} player={player} copied={copied} onCopy={(key, text) => void copy(key, text)} />
      </section>

      <dl className="mt-5 grid max-w-[560px] grid-cols-[120px_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[13px]" data-testid="sound-item-details">
        <dt className="text-(--faint)">Catégorie</dt>
        <dd>{category}</dd>
        <dt className="text-(--faint)">Durée</dt>
        <dd className="font-mono tabular-nums">{formatDuration(sound.ms)}</dd>
        <dt className="text-(--faint)">Fichier</dt>
        <dd className="font-mono">
          {formatSize(sound.bytes)} · MP3 · {sound.file}
        </dd>
        <dt className="text-(--faint)">Source</dt>
        <dd>
          <a href={pack.url} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
            {pack.name}
          </a>{" "}
          de Kenney, {pack.license}, via{" "}
          <a href={source.repo} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
            {source.name}
          </a>{" "}
          ({source.license})
        </dd>
      </dl>

      <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="installer" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2.5">
          <h2 id="installer" className="text-lg font-semibold tracking-[-0.02em]">
            Installer
          </h2>
          <Command text={soundInstallCommand(sound.slug)} label="Copier la commande" testId="sound-item-install" />
          <p className="text-xs text-muted-foreground">
            Sans{" "}
            <Link href={SETUP_HREF} className="underline underline-offset-4 hover:text-foreground">
              déclarer le registre
            </Link>
            , par l&apos;adresse de l&apos;élément :
          </p>
          <Command text={soundInstallCommand(sound.slug, { url: true })} label="Copier la commande par URL" testId="sound-item-install-url" />
          <p className="text-xs text-muted-foreground">
            Le son arrive en module, son MP3 inclus : il se joue hors ligne, depuis n&apos;importe quel hébergeur, avec le moteur use-sound.
          </p>
        </section>
        <section aria-labelledby="utiliser" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 id="utiliser" className="text-lg font-semibold tracking-[-0.02em]">
              Utiliser
            </h2>
            <CopyButton text={usage} label="Copier le code" caption="Copier" />
          </div>
          <pre
            tabIndex={0}
            aria-label="Exemple d'utilisation"
            className="overflow-x-auto rounded-lg bg-surface-2 p-3.5 font-mono text-[12px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {usage}
          </pre>
        </section>
      </div>
    </>
  );
}

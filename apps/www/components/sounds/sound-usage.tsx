"use client";

import { useCopy } from "@/components/collections/panel-kit";
import { Icon } from "@/components/site/icons";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { installCommand } from "@/lib/site/install";
import { soundAudioPath, type SoundIndex } from "@/lib/sounds/types";
import { SoundButton } from "@/registry/dahomey/ui/sound/sound-button";

const nf = new Intl.NumberFormat("fr-FR");

const HOOK = `import { useSound } from "@/components/dahomey/sound/use-sound";
import { confirmation001Sound } from "@/components/dahomey/sound/sounds/confirmation-001";

export function SaveButton() {
  const [play] = useSound(confirmation001Sound, { volume: 0.6 });
  return <button onClick={() => play()}>Enregistrer</button>;
}`;

const SPRITE = `// Several sounds in one file: [start, duration] in milliseconds.
const [play] = useSound(uiSprite, {
  sprite: { tap: [0, 120], done: [400, 650] },
});
play("done");`;

const PROVIDER = `import { SoundProvider } from "@/components/dahomey/sound/sound-provider";
import { SoundButton } from "@/components/dahomey/sound/sound-button";

<SoundProvider storageKey="sons" reducedMotion="soften">
  <SoundButton sound={click001Sound}>Valider</SoundButton>
</SoundProvider>`;

/** Demo sounds, served by the site. */
const DEMO = {
  press: { name: "click-001", src: soundAudioPath("click-001") },
  done: { name: "confirmation-002", src: soundAudioPath("confirmation-002") },
  hover: { name: "tick-001", src: soundAudioPath("tick-001") },
};

function Snippet({ id, label, code, copied, onCopy }: { id: string; label: string; code: string; copied: boolean; onCopy: (id: string, code: string) => void }) {
  return (
    <div className="relative">
      <pre
        tabIndex={0}
        role="region"
        aria-label={label}
        className="overflow-x-auto rounded-lg bg-surface-1 py-3 pr-12 pl-3.5 font-mono text-xs leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {code}
      </pre>
      <button
        type="button"
        aria-label={copied ? "Copié" : `Copier : ${label}`}
        onClick={() => onCopy(id, code)}
        className="absolute top-2 right-2 grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        {copied ? <VerifiedBadge size={14} /> : <Icon name="copy" className="size-3.5" />}
      </button>
    </div>
  );
}

/** How to use the sounds: the three items, a live SoundButton, and the credits. */
export function SoundUsage({ credits }: { credits: Pick<SoundIndex, "packs" | "source"> | null }) {
  const { copied, copy } = useCopy();
  const onCopy = (id: string, code: string) => void copy(id, code);
  return (
    <section id="utiliser" aria-labelledby="utiliser-titre" className="mt-14 grid max-w-[760px] scroll-mt-20 gap-4 text-sm text-muted-foreground">
      <h2 id="utiliser-titre" className="text-lg font-semibold tracking-[-0.02em] text-foreground">
        Utiliser un son
      </h2>
      <p>
        Chaque son s&apos;installe seul : <code className="font-mono text-foreground">sound-&lt;nom&gt;</code> apporte un fichier qui contient le
        MP3 (il joue hors ligne, sans dépendre du site) et le moteur <code className="font-mono text-foreground">use-sound</code> : Web Audio,
        fichier décodé une fois et préchargé, volume, vitesse, pause et reprise, sprites.
      </p>
      <Snippet id="install" label="Installer un son" code={installCommand("pnpm", "sound-confirmation-001")} copied={copied === "install"} onCopy={onCopy} />
      <Snippet id="hook" label="Jouer un son avec useSound" code={HOOK} copied={copied === "hook"} onCopy={onCopy} />
      <Snippet id="sprite" label="Sprites" code={SPRITE} copied={copied === "sprite"} onCopy={onCopy} />

      <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.01em] text-foreground">Volume global et bouton sonore</h3>
      <p>
        <code className="font-mono text-foreground">sound-provider</code> donne un volume et un interrupteur communs à tous les sons, mémorisés
        si tu veux. « Réduire les animations » n&apos;est qu&apos;un indice : par défaut, les sons passent à mi-volume ; tu peux les couper ou
        ignorer ce réglage. <code className="font-mono text-foreground">sound-button</code> joue son son à l&apos;appui, au clic ou au survol.
      </p>
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-1 p-4" data-testid="sound-button-demo">
        <SoundButton sound={DEMO.press}>À l&apos;appui</SoundButton>
        <SoundButton sound={DEMO.done} trigger="click" variant="primary">
          Au clic
        </SoundButton>
        <SoundButton sound={DEMO.hover} trigger="hover" variant="ghost">
          Au survol
        </SoundButton>
      </div>
      <Snippet id="provider" label="SoundProvider et SoundButton" code={PROVIDER} copied={copied === "provider"} onCopy={onCopy} />
      <Snippet
        id="items"
        label="Installer le moteur, le provider et le bouton"
        code={`${installCommand("pnpm", "use-sound")} @dahomey/sound-provider @dahomey/sound-button`}
        copied={copied === "items"}
        onCopy={onCopy}
      />

      {credits && (
        <p className="mt-4 text-xs leading-relaxed" data-testid="sound-credits">
          Sons de Kenney (
          {credits.packs.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ", "}
              <a href={p.url} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
                {p.name}
              </a>{" "}
              {nf.format(p.count)}
            </span>
          ))}
          ), dédiés au domaine public (CC0 1.0). Encodés et décrits par{" "}
          <a href={credits.source.repo} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
            {credits.source.name}
          </a>{" "}
          (licence {credits.source.license}). Merci à Kenney.
        </p>
      )}
    </section>
  );
}

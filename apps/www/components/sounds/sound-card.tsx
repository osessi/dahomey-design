"use client";

import { memo, useEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { Link } from "@/i18n/navigation";
import { soundInstallCommand, soundUsage } from "@/lib/sounds/export";
import { decodePeaks, soundAudioPath, type SoundEntry } from "@/lib/sounds/types";
import { cn } from "@/lib/utils";
import type { CatalogPlayer } from "./use-catalog-player";

const seconds = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const kilo = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

export const formatDuration = (ms: number) => `${seconds.format(ms / 1000)} s`;
export const formatSize = (bytes: number) => (bytes < 1024 ? `${bytes} o` : `${kilo.format(bytes / 1024)} Ko`);

const W = 240;
const H = 40;

/** The bars of a waveform, centred on the axis. */
function Bars({ peaks }: { peaks: number[] }) {
  const step = W / peaks.length;
  const bar = Math.max(1.5, step * 0.56);
  return (
    <>
      {peaks.map((p, i) => {
        const h = Math.max(2, p * (H - 2));
        return <rect key={i} x={i * step + (step - bar) / 2} y={(H - h) / 2} width={bar} height={h} rx={bar / 2} />;
      })}
    </>
  );
}

/**
 * The waveform of a sound, drawn from its decoded audio (built with the data),
 * the played part in the theme colour. A click or tap seeks there.
 */
function Waveform({ peaks, slug, title, player, active }: { peaks: number[]; slug: string; title: string; player: CatalogPlayer; active: boolean }) {
  const top = useRef<SVGSVGElement>(null);

  // While this sound plays, follow its position frame by frame (no re-render).
  useEffect(() => {
    const node = top.current;
    if (!node) return;
    const paint = () => node.style.setProperty("clip-path", `inset(0 ${(1 - Math.min(1, player.progress(slug))) * 100}% 0 0)`);
    paint();
    if (!active) return;
    let frame = requestAnimationFrame(function loop() {
      paint();
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, player, slug]);

  const seek = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    player.toggle(slug, Math.min(0.98, Math.max(0, (event.clientX - box.left) / box.width)));
  };

  return (
    <div
      aria-hidden
      onPointerDown={seek}
      title={`Lire ${title} à partir de ce point`}
      className="relative h-10 w-full cursor-pointer touch-manipulation"
      data-testid="sound-waveform"
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full fill-[var(--faint)] opacity-60 transition-opacity group-hover/card:opacity-90">
        <Bars peaks={peaks} />
      </svg>
      <svg
        ref={top}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full fill-primary"
        style={{ clipPath: "inset(0 100% 0 0)" }}
      >
        <Bars peaks={peaks} />
      </svg>
    </div>
  );
}

function PlayGlyph({ playing, loading }: { playing: boolean; loading: boolean }) {
  if (loading)
    return (
      <svg viewBox="0 0 24 24" className="size-4 animate-spin motion-reduce:animate-none" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
        <path d="M12 4a8 8 0 1 0 8 8" />
      </svg>
    );
  return playing ? (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="size-4 translate-x-[1px]" fill="currentColor" aria-hidden>
      <path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z" />
    </svg>
  );
}

const ACTION =
  "grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none";

export type SoundCardProps = {
  sound: SoundEntry;
  category: string;
  player: CatalogPlayer;
  copied: string | null;
  onCopy: (key: string, text: string) => void;
  /** The sound's own page: its title links there (the catalogue grid). */
  href?: string;
};

/** One sound: play and pause, its waveform, duration and size, and how to take it. */
export const SoundCard = memo(function SoundCard({ sound, category, player, copied, onCopy, href }: SoundCardProps) {
  const peaks = useMemo(() => decodePeaks(sound.peaks), [sound.peaks]);
  const playing = player.playing === sound.slug;
  const loading = player.loading === sound.slug;
  const keyCmd = `cmd:${sound.slug}`;
  const keyCode = `code:${sound.slug}`;

  // Space on the focused card plays or pauses it (buttons inside keep their own Space).
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      player.toggle(sound.slug);
    }
  };

  return (
    <div
      role="group"
      tabIndex={0}
      aria-label={`${sound.title}, ${category}, ${formatDuration(sound.ms)}. Espace pour écouter.`}
      onKeyDown={onKeyDown}
      data-testid="sound-card"
      data-slug={sound.slug}
      data-playing={playing ? "" : undefined}
      className={cn(
        "group/card flex size-full flex-col gap-2 rounded-xl p-3 outline-none transition-colors duration-150 motion-reduce:transition-none",
        "focus-visible:ring-2 focus-visible:ring-ring",
        playing ? "bg-surface-2" : "bg-surface-1 hover:bg-surface-2",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={() => player.toggle(sound.slug)}
          aria-label={playing ? `Mettre en pause ${sound.title}` : `Écouter ${sound.title}`}
          data-testid="sound-play"
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full transition-[background-color,color,scale] duration-150 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            playing ? "bg-primary text-primary-foreground" : "bg-surface-2 text-foreground group-hover/card:bg-surface-3",
          )}
        >
          <PlayGlyph playing={playing} loading={loading} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] leading-tight font-medium" title={sound.desc || sound.title}>
            {href ? (
              <Link href={href} className="rounded-sm underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-ring" data-testid="sound-link">
                {sound.title}
              </Link>
            ) : (
              sound.title
            )}
          </p>
          <p className="mt-0.5 truncate text-[11px] leading-tight text-[var(--faint)]">{category}</p>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">{formatDuration(sound.ms)}</span>
      </div>

      <Waveform peaks={peaks} slug={sound.slug} title={sound.title} player={player} active={playing} />

      <div className="mt-auto flex items-center gap-0.5">
        <span className="font-mono text-[11px] text-[var(--faint)] tabular-nums">{formatSize(sound.bytes)} · MP3</span>
        <span className="ml-auto flex items-center gap-0.5">
          <button type="button" className={ACTION} aria-label={`Copier la commande d'installation de ${sound.title}`} title="Copier la commande" onClick={() => onCopy(keyCmd, soundInstallCommand(sound.slug))} data-testid="sound-copy-command">
            {copied === keyCmd ? (
              <VerifiedBadge size={14} />
            ) : (
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m5 8 4 4-4 4M12 17h7" />
              </svg>
            )}
          </button>
          <button type="button" className={ACTION} aria-label={`Copier le code de ${sound.title}`} title="Copier le code" onClick={() => onCopy(keyCode, soundUsage(sound.slug))} data-testid="sound-copy-code">
            {copied === keyCode ? (
              <VerifiedBadge size={14} />
            ) : (
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5" />
              </svg>
            )}
          </button>
          <a className={ACTION} href={soundAudioPath(sound.slug)} download={`${sound.slug}.mp3`} aria-label={`Télécharger ${sound.title} (MP3)`} title="Télécharger le MP3" data-testid="sound-download">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
            </svg>
          </a>
        </span>
      </div>
    </div>
  );
});

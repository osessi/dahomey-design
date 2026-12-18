"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { fileKind, formatBytes, shortDate, type FileKind, type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type PreviewFile = {
  id: string;
  name: string;
  /** Where the file is served from (for images, PDF, audio, video and downloads). */
  src: string;
  /** MIME type; the name's extension is used without it. */
  type?: string;
  size?: number;
  /** ISO date. */
  updatedAt?: string;
  /** The text of a text file, shown as is. */
  text?: string;
  /** Alternative text for an image. */
  alt?: string;
};

const TEXT = {
  fr: {
    preview: "Aperçu",
    close: "Fermer l'aperçu",
    prev: "Fichier précédent",
    next: "Fichier suivant",
    download: "Télécharger",
    zoomIn: "Agrandir",
    zoomOut: "Réduire",
    fit: "Ajuster",
    none: "Pas d'aperçu pour ce type de fichier.",
    of: (i: number, n: number) => `${i} sur ${n}`,
    openPrefix: "Ouvrir l'aperçu de",
    files: "Fichiers",
    kind: { image: "Image", pdf: "PDF", text: "Texte", audio: "Audio", video: "Vidéo", other: "Fichier" } as Record<FileKind, string>,
  },
  en: {
    preview: "Preview",
    close: "Close the preview",
    prev: "Previous file",
    next: "Next file",
    download: "Download",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit",
    none: "No preview for this kind of file.",
    of: (i: number, n: number) => `${i} of ${n}`,
    openPrefix: "Open the preview of",
    files: "Files",
    kind: { image: "Image", pdf: "PDF", text: "Text", audio: "Audio", video: "Video", other: "File" } as Record<FileKind, string>,
  },
};

const ZOOMS = [1, 1.5, 2, 3];

/**
 * A file preview in a modal dialog: the file's name, kind, size and date in the bar; images
 * that zoom (buttons, + and −) and pan by scrolling; PDFs in the browser's own reader; text,
 * audio and video in place; anything else as a card with its download. Arrows move to the
 * previous and next file, Escape closes and focus goes back where it was. Built on the native
 * dialog element: the page behind is inert.
 */
export function FilePreview({
  files,
  index,
  open,
  onIndexChange,
  onClose,
  locale = "fr",
}: {
  files: PreviewFile[];
  index: number;
  open: boolean;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  locale?: Locale;
}) {
  const t = TEXT[locale];
  const dialog = React.useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = React.useState(0);
  const file = files[index];
  const kind = file ? fileKind(file) : "other";
  const n = files.length;
  const titleId = React.useId();

  React.useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal?.();
    if (!open && d.open) d.close();
  }, [open]);
  React.useEffect(() => setZoom(0), [index]);

  const go = (delta: number) => onIndexChange((index + delta + n) % n);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "AUDIO" || tag === "VIDEO") return;
    if (e.key === "ArrowRight" && n > 1) {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft" && n > 1) {
      e.preventDefault();
      go(-1);
    } else if (kind === "image" && (e.key === "+" || e.key === "=")) setZoom((z) => Math.min(ZOOMS.length - 1, z + 1));
    else if (kind === "image" && e.key === "-") setZoom((z) => Math.max(0, z - 1));
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      onClick={(e) => e.target === dialog.current && onClose()}
      className="m-auto h-[min(92dvh,820px)] w-[min(96vw,1080px)] max-w-none overflow-hidden rounded-xl bg-background p-0 text-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent),0_30px_80px_-30px_rgb(0_0_0/0.6)] backdrop:bg-[rgb(0_0_0/0.62)] open:grid open:grid-rows-[auto_minmax(0,1fr)] motion-safe:open:animate-[dh-preview-in_220ms_cubic-bezier(0.2,0.8,0.2,1)]"
    >
      {file ? (
        <>
          <header className="flex items-center gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] px-3 py-2.5 sm:px-4">
            <span aria-hidden="true" className="grid h-8 min-w-10 place-items-center rounded-md bg-[var(--surface-2,var(--muted))] px-1.5 font-mono text-[10px] font-medium tracking-[0.04em] text-muted-foreground uppercase">
              {file.name.split(".").pop()}
            </span>
            <div className="grid min-w-0 flex-1">
              <h2 id={titleId} className="truncate text-[14px] font-semibold">
                {file.name}
              </h2>
              <p className="truncate font-mono text-[11px] text-muted-foreground">
                {t.kind[kind]}
                {file.size !== undefined ? ` · ${formatBytes(file.size, locale)}` : ""}
                {file.updatedAt ? ` · ${shortDate(file.updatedAt, locale)}` : ""}
                {n > 1 ? ` · ${t.of(index + 1, n)}` : ""}
              </p>
            </div>
            {kind === "image" ? (
              <div className="hidden items-center gap-1 sm:flex">
                <ToolButton label={t.zoomOut} disabled={zoom === 0} onClick={() => setZoom((z) => Math.max(0, z - 1))}>
                  <path d="M3.5 8h9" />
                </ToolButton>
                <button type="button" onClick={() => setZoom(0)} className={cn("h-8 min-w-14 rounded-md px-2 font-mono text-[11.5px] text-muted-foreground tabular-nums hover:text-foreground", FOCUS)} aria-label={t.fit}>
                  {Math.round(ZOOMS[zoom] * 100)} %
                </button>
                <ToolButton label={t.zoomIn} disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))}>
                  <path d="M3.5 8h9M8 3.5v9" />
                </ToolButton>
                <span aria-hidden="true" className="mx-1 h-5 w-px bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]" />
              </div>
            ) : null}
            <a href={file.src} download={file.name} aria-label={t.download} className={cn(TOOL, FOCUS)}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 2.5v7.5M5 7l3 3 3-3M3 12.5h10" />
              </svg>
            </a>
            <ToolButton label={t.close} onClick={onClose}>
              <path d="M4 4l8 8M12 4l-8 8" />
            </ToolButton>
          </header>

          <div className="relative min-h-0 bg-[var(--surface-1,var(--card))]">
            {kind === "image" ? (
              <div tabIndex={0} aria-label={file.alt ?? file.name} role="group" className={cn("size-full overflow-auto", FOCUS)}>
                <div className="grid min-h-full min-w-full place-items-center p-4" style={{ width: `${ZOOMS[zoom] * 100}%`, height: zoom ? `${ZOOMS[zoom] * 100}%` : "100%" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={file.src} alt={file.alt ?? ""} className={cn("rounded-md", zoom ? "h-full w-full object-contain" : "max-h-full max-w-full object-contain")} draggable={false} />
                </div>
              </div>
            ) : kind === "pdf" ? (
              <iframe src={file.src} title={file.name} className="size-full bg-white" />
            ) : kind === "text" ? (
              <pre tabIndex={0} className={cn("size-full overflow-auto p-5 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap", FOCUS)}>
                {file.text ?? ""}
              </pre>
            ) : kind === "audio" ? (
              <div className="grid size-full place-items-center p-6">
                <audio controls src={file.src} className="w-full max-w-md">
                  <track kind="captions" />
                </audio>
              </div>
            ) : kind === "video" ? (
              <div className="grid size-full place-items-center bg-black p-2">
                <video controls src={file.src} className="max-h-full max-w-full" />
              </div>
            ) : (
              <div className="grid size-full place-items-center p-6 text-center">
                <div className="grid justify-items-center gap-3">
                  <span aria-hidden="true" className="grid h-16 w-13 place-items-center rounded-md bg-[var(--surface-2,var(--muted))] font-mono text-[11px] text-muted-foreground uppercase">
                    {file.name.split(".").pop()}
                  </span>
                  <p className="text-[13.5px] text-muted-foreground">{t.none}</p>
                  <a href={file.src} download={file.name} className={cn("h-9 rounded-lg bg-foreground px-4 text-[13px] leading-9 font-medium text-background", FOCUS)}>
                    {t.download}
                  </a>
                </div>
              </div>
            )}
            {n > 1 ? (
              <>
                <NavButton side="left" label={t.prev} onClick={() => go(-1)} />
                <NavButton side="right" label={t.next} onClick={() => go(1)} />
              </>
            ) : null}
          </div>
        </>
      ) : null}
      <style>{`@keyframes dh-preview-in{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}`}</style>
    </dialog>
  );
}

const TOOL = "grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground disabled:opacity-40";

function ToolButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className={cn(TOOL, FOCUS)}>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

function NavButton({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn("absolute top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-background text-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] transition-transform hover:scale-105 motion-reduce:transition-none", side === "left" ? "left-3" : "right-3", FOCUS)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {side === "left" ? <path d="M10 3.5L5.5 8l4.5 4.5" /> : <path d="M6 3.5L10.5 8 6 12.5" />}
      </svg>
    </button>
  );
}

/**
 * A grid of file tiles (a thumbnail for images, the extension otherwise) that opens the preview
 * on the chosen file.
 */
export function FileGallery({ files, label, locale = "fr", className }: { files: PreviewFile[]; label?: string; locale?: Locale; className?: string }) {
  const t = TEXT[locale];
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  return (
    <div className={cn("@container", className)}>
      <ul aria-label={label ?? t.files} className="grid grid-cols-2 gap-2 @[30rem]:grid-cols-3 @[48rem]:grid-cols-4">
        {files.map((f, i) => {
          const kind = fileKind(f);
          return (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => {
                  setIndex(i);
                  setOpen(true);
                }}
                className={cn("group/tile grid w-full gap-2 rounded-lg bg-[var(--surface-1,var(--card))] p-2 text-left transition-colors hover:bg-[var(--surface-2,var(--muted))]", FOCUS)}
              >
                <span aria-hidden="true" className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-md bg-[var(--surface-2,var(--muted))]">
                  {kind === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.src} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover/tile:scale-[1.03] motion-reduce:transition-none" />
                  ) : (
                    <span className="grid justify-items-center gap-1.5">
                      <span className="font-mono text-[18px] font-semibold tracking-[-0.02em] text-foreground uppercase">{f.name.split(".").pop()}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{t.kind[kind]}</span>
                    </span>
                  )}
                </span>
                <span className="grid gap-0.5 px-0.5 pb-0.5">
                  <span className="truncate text-[13px] font-medium">
                    <span className="sr-only">{t.openPrefix}</span> {f.name}
                  </span>
                  <span className="font-mono text-[10.5px] text-muted-foreground">{f.size !== undefined ? formatBytes(f.size, locale) : t.kind[kind]}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <FilePreview files={files} index={index} open={open} onIndexChange={setIndex} onClose={() => setOpen(false)} locale={locale} />
    </div>
  );
}

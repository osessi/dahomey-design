"use client";

/*
 * A PDF viewer on pdf.js: the library loads only when a document is shown, pages
 * render only near the viewport (sharp at any zoom and pixel density), thumbnails
 * on the side, zoom in steps or to the width. Each page takes an overlay, which
 * is where the field editor and the signing flow draw their fields.
 */

import * as React from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { cn } from "@/lib/utils";
import type { PageBox, Rect } from "./sign-core";
import { SignIcon } from "./sign-icons";

export type PdfSource = string | Uint8Array | ArrayBuffer;

/** One page: its size in points as displayed (rotation applied) and its box for stamping. */
export type PdfPage = { index: number; width: number; height: number; box: PageBox };

type PdfState = { status: "idle" | "loading" | "ready" | "error"; doc: PDFDocumentProxy | null; pages: PdfPage[]; error: string | null };

/** Where pdf.js finds its worker. Override it if your bundler cannot resolve this URL. */
export function defaultWorkerSrc() {
  return new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
}

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;
function loadPdfjs(workerSrc?: string) {
  pdfjsPromise ??= import("pdfjs-dist");
  return pdfjsPromise.then((pdfjs) => {
    if (!pdfjs.GlobalWorkerOptions.workerSrc) pdfjs.GlobalWorkerOptions.workerSrc = workerSrc ?? defaultWorkerSrc();
    return pdfjs;
  });
}

/** Loads a PDF and reads the size of every page. Bytes are copied: the caller keeps its buffer. */
export function usePdfDocument(src: PdfSource | null | undefined, workerSrc?: string): PdfState {
  const [state, setState] = React.useState<PdfState>({ status: "idle", doc: null, pages: [], error: null });

  React.useEffect(() => {
    if (!src) {
      setState({ status: "idle", doc: null, pages: [], error: null }); // eslint-disable-line react-hooks/set-state-in-effect -- reset when the source goes away
      return;
    }
    let alive = true;
    let task: PDFDocumentLoadingTask | null = null;
    setState((s) => ({ ...s, status: "loading", error: null }));
    loadPdfjs(workerSrc)
      .then(async (pdfjs) => {
        const params = typeof src === "string" ? { url: src } : { data: (src instanceof Uint8Array ? src : new Uint8Array(src)).slice() };
        task = pdfjs.getDocument(params);
        const doc = await task.promise;
        const pages: PdfPage[] = [];
        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const vp = page.getViewport({ scale: 1 });
          const [x0, y0, x1, y1] = page.view;
          pages.push({ index: i - 1, width: vp.width, height: vp.height, box: { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rotation: page.rotate } });
        }
        if (alive) setState({ status: "ready", doc, pages, error: null });
      })
      .catch((err: unknown) => {
        if (alive) setState({ status: "error", doc: null, pages: [], error: err instanceof Error ? err.message : String(err) });
      });
    return () => {
      alive = false;
      void task?.destroy();
    };
  }, [src, workerSrc]);

  return state;
}

/** Renders one page into a canvas at the given CSS scale, sharp on high-density screens. */
function PageCanvas({ doc, index, scale, className }: { doc: PDFDocumentProxy; index: number; scale: number; className?: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = React.useState(false);
  React.useEffect(() => {
    let task: RenderTask | null = null;
    let alive = true;
    doc.getPage(index + 1).then((page) => {
      const canvas = ref.current;
      if (!alive || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const viewport = page.getViewport({ scale: scale * dpr });
      // Draw into a fresh canvas, then swap: no blank frame while zooming.
      const off = document.createElement("canvas");
      off.width = Math.ceil(viewport.width);
      off.height = Math.ceil(viewport.height);
      task = page.render({ canvas: off, viewport });
      task.promise
        .then(() => {
          if (!alive || !ref.current) return;
          const c = ref.current;
          c.width = off.width;
          c.height = off.height;
          c.getContext("2d")?.drawImage(off, 0, 0);
          setDrawn(true);
        })
        .catch(() => {});
    });
    return () => {
      alive = false;
      task?.cancel();
    };
  }, [doc, index, scale]);
  return <canvas ref={ref} aria-hidden="true" data-drawn={drawn || undefined} className={cn("block size-full", className)} />;
}

export type PdfViewerHandle = {
  scrollToPage: (index: number, behavior?: ScrollBehavior) => void;
  /** Scrolls a rect of a page (fractions) into the middle of the view. */
  scrollToRect: (index: number, rect: Rect, behavior?: ScrollBehavior) => void;
};

export type PdfOverlayProps = { page: PdfPage; width: number; height: number; scale: number };

export type PdfViewerProps = {
  src: PdfSource | null | undefined;
  /** File name shown in the toolbar. */
  name?: string;
  /** Show the thumbnail rail (from 768 px wide). */
  thumbnails?: boolean;
  /** Draws over each page, in CSS pixels of that page. */
  renderOverlay?: (props: PdfOverlayProps) => React.ReactNode;
  /** Extra controls at the end of the toolbar. */
  toolbar?: React.ReactNode;
  /** Something to show at the side of the pages (a field palette, a recipients list). */
  aside?: React.ReactNode;
  onLoad?: (pages: PdfPage[]) => void;
  /** The page most in view changed. */
  onPageChange?: (index: number) => void;
  /** The zoom changed (CSS pixels per PDF point). */
  onScaleChange?: (scale: number) => void;
  workerSrc?: string;
  ref?: React.Ref<PdfViewerHandle>;
  className?: string;
  /** Classes for the scrolling area (its height, mostly). */
  viewportClassName?: string;
};

const ZOOMS = [0.5, 0.67, 0.8, 1, 1.25, 1.5, 2];

export function PdfViewer({ src, name, thumbnails = true, renderOverlay, toolbar, aside, onLoad, onPageChange, onScaleChange, workerSrc, ref, className, viewportClassName }: PdfViewerProps) {
  const { status, doc, pages, error } = usePdfDocument(src, workerSrc);
  const scroller = React.useRef<HTMLDivElement>(null);
  const pageEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const [fitScale, setFitScale] = React.useState(1);
  const [zoom, setZoom] = React.useState<number | "fit">("fit");
  const [current, setCurrent] = React.useState(0);
  const [visible, setVisible] = React.useState<Set<number>>(() => new Set([0, 1]));
  const scale = zoom === "fit" ? fitScale : zoom;
  const loaded = React.useEffectEvent((p: PdfPage[]) => onLoad?.(p));
  const paged = React.useEffectEvent((i: number) => onPageChange?.(i));
  const scaled = React.useEffectEvent((s: number) => onScaleChange?.(s));
  React.useEffect(() => paged(current), [current]);
  React.useEffect(() => scaled(scale), [scale]);

  React.useEffect(() => {
    if (status === "ready") loaded(pages);
  }, [status, pages]);

  // Fit to width: follows the scrolling area's width.
  React.useEffect(() => {
    const el = scroller.current;
    if (!el || pages.length === 0) return;
    const widest = Math.max(...pages.map((p) => p.width));
    const measure = () => setFitScale(Math.max(0.3, Math.min(1.6, (el.clientWidth - 40) / widest)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [pages]);

  // Render only the pages near the view; track the page most in view.
  React.useEffect(() => {
    const root = scroller.current;
    if (!root || pages.length === 0) return;
    const near = new IntersectionObserver(
      (entries) => {
        setVisible((prev) => {
          const next = new Set(prev);
          for (const e of entries) if (e.isIntersecting) next.add(Number((e.target as HTMLElement).dataset.page));
          return next.size === prev.size ? prev : next;
        });
      },
      { root, rootMargin: "800px 0px" },
    );
    const ratios = new Map<number, number>();
    const inView = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(Number((e.target as HTMLElement).dataset.page), e.intersectionRatio);
        let best = 0;
        let bestRatio = -1;
        for (const [i, r] of ratios) if (r > bestRatio) [best, bestRatio] = [i, r];
        setCurrent(best);
      },
      { root, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    for (const el of pageEls.current) {
      if (!el) continue;
      near.observe(el);
      inView.observe(el);
    }
    return () => {
      near.disconnect();
      inView.disconnect();
    };
  }, [pages]);

  const scrollToPage = React.useCallback((index: number, behavior: ScrollBehavior = "smooth") => {
    const el = pageEls.current[index];
    const root = scroller.current;
    if (el && root) root.scrollTo({ top: el.offsetTop - 16, behavior });
  }, []);

  React.useImperativeHandle(
    ref,
    () => ({
      scrollToPage,
      scrollToRect: (index, rect, behavior = "smooth") => {
        const el = pageEls.current[index];
        const root = scroller.current;
        if (!el || !root) return;
        const top = el.offsetTop + rect.y * el.offsetHeight - root.clientHeight / 2 + (rect.height * el.offsetHeight) / 2;
        root.scrollTo({ top: Math.max(0, top), behavior });
      },
    }),
    [scrollToPage],
  );

  const stepZoom = (dir: 1 | -1) => {
    const base = scale;
    const next = dir > 0 ? ZOOMS.find((z) => z > base + 0.01) : [...ZOOMS].reverse().find((z) => z < base - 0.01);
    if (next) setZoom(next);
  };

  return (
    <div data-slot="pdf-viewer" data-status={status} className={cn("flex min-w-0 flex-col overflow-hidden rounded-xl bg-surface-1", className)}>
      <div className="flex h-11 shrink-0 items-center gap-1 px-2">
        <span className="flex min-w-0 items-center gap-2 px-1.5 text-[13px]">
          <SignIcon name="file" className="text-muted-foreground" />
          <span className="truncate font-medium">{name ?? "Document"}</span>
        </span>
        <span className="ml-auto font-mono text-[11px] whitespace-nowrap text-muted-foreground tabular-nums" aria-live="polite" data-testid="pdf-page-indicator">
          {pages.length ? `${current + 1} / ${pages.length}` : ""}
        </span>
        <div role="group" aria-label="Zoom" className="ml-2 flex items-center rounded-md bg-surface-2 p-0.5">
          <ToolButton label="Réduire" onClick={() => stepZoom(-1)} disabled={!pages.length || scale <= ZOOMS[0] + 0.01}>
            <SignIcon name="minus" />
          </ToolButton>
          <button
            type="button"
            onClick={() => setZoom("fit")}
            aria-pressed={zoom === "fit"}
            title="Ajuster à la largeur"
            className="h-7 min-w-14 rounded-[5px] px-1.5 font-mono text-[11px] text-muted-foreground tabular-nums transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-foreground"
          >
            {Math.round(scale * 100)} %
          </button>
          <ToolButton label="Agrandir" onClick={() => stepZoom(1)} disabled={!pages.length || scale >= ZOOMS[ZOOMS.length - 1] - 0.01}>
            <SignIcon name="plus" />
          </ToolButton>
        </div>
        {toolbar}
      </div>

      <div className="flex min-h-0 flex-1">
        {thumbnails && pages.length > 1 && doc && (
          <nav aria-label="Pages" className="hidden w-[104px] shrink-0 overflow-y-auto px-2 pb-3 md:block">
            <ol className="grid gap-2.5">
              {pages.map((p) => (
                <li key={p.index}>
                  <button
                    type="button"
                    onClick={() => scrollToPage(p.index)}
                    aria-current={current === p.index ? "page" : undefined}
                    aria-label={`Page ${p.index + 1}`}
                    className="group/th grid w-full gap-1 rounded-md p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className="block overflow-hidden rounded-[3px] bg-white opacity-70 shadow-[0_0_0_1px_rgb(22_24_29/0.1)] ring-offset-2 ring-offset-[var(--surface-1)] transition-[opacity,box-shadow] group-hover/th:opacity-100 group-aria-[current=page]/th:opacity-100 group-aria-[current=page]/th:ring-2 group-aria-[current=page]/th:ring-primary"
                      style={{ aspectRatio: `${p.width} / ${p.height}` }}
                    >
                      <PageCanvas doc={doc} index={p.index} scale={80 / p.width} />
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground tabular-nums group-aria-[current=page]/th:text-foreground">{p.index + 1}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div ref={scroller} data-testid="pdf-scroller" className={cn("relative h-[620px] min-w-0 flex-1 overflow-auto rounded-lg bg-surface-2 [scrollbar-gutter:stable]", viewportClassName)}>
          {status === "loading" && <PagesSkeleton />}
          {status === "error" && (
            <div role="alert" className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
              Ce document ne peut pas être ouvert.
              {error ? <span className="mt-1 block font-mono text-[11px] opacity-70">{error}</span> : null}
            </div>
          )}
          {doc && pages.length > 0 && (
            <div className="flex w-max min-w-full flex-col items-center gap-4 p-5">
              {pages.map((p) => {
                const width = p.width * scale;
                const height = p.height * scale;
                return (
                  <div
                    key={p.index}
                    ref={(el) => {
                      pageEls.current[p.index] = el;
                    }}
                    data-page={p.index}
                    data-testid="pdf-page"
                    role="group"
                    aria-label={`Page ${p.index + 1} sur ${pages.length}`}
                    className="relative shrink-0 bg-white"
                    style={{ width, height, borderRadius: 2 }}
                  >
                    {visible.has(p.index) && <PageCanvas doc={doc} index={p.index} scale={scale} className="absolute inset-0" />}
                    {renderOverlay && <div className="absolute inset-0">{renderOverlay({ page: p, width, height, scale })}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {aside}
      </div>
    </div>
  );
}

function ToolButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-7 place-items-center rounded-[5px] text-muted-foreground transition-colors outline-none hover:bg-surface-3 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function PagesSkeleton() {
  return (
    <div className="flex flex-col items-center gap-4 p-5" aria-label="Chargement du document" role="status">
      {[0, 1].map((i) => (
        <div key={i} className="aspect-[1/1.414] w-[min(520px,90%)] animate-pulse rounded-[2px] bg-surface-3 motion-reduce:animate-none" />
      ))}
    </div>
  );
}

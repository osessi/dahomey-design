"use client";

/*
 * A QR code card: a link (to sign in, to check a document) as a QR code drawn
 * in SVG with soft modules and round finder eyes, its short code in mono for
 * people who type, and the actions around it: show it large for a room,
 * download it as SVG or PNG, print it, copy the link.
 */

import * as React from "react";
import QRCode from "qrcode";
import { cn } from "@/lib/utils";
import { MorphDialog } from "./morph-dialog";
import { downloadPdf } from "./sign-core";
import { SignIcon, SignRosette, type SignIconName } from "./sign-icons";

export type QrLevel = "L" | "M" | "Q" | "H";

/** The modules of a QR code: a size × size grid of dark (true) and light cells. */
export function qrMatrix(value: string, level: QrLevel = "M"): { size: number; dark: (x: number, y: number) => boolean } {
  const qr = QRCode.create(value, { errorCorrectionLevel: level });
  const { size, data } = qr.modules;
  return { size, dark: (x, y) => Boolean(data[y * size + x]) };
}

const isFinder = (x: number, y: number, size: number) => (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);

/** The QR code as a standalone SVG string, with a quiet zone of four modules. */
export function qrSvg(value: string, { level = "M" as QrLevel, ink = "#16181d", paper = "#fbfaf6", title = "" } = {}): string {
  const { size, dark } = qrMatrix(value, level);
  const q = 4;
  const total = size + q * 2;
  let body = "";
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) if (dark(x, y) && !isFinder(x, y, size)) body += `<rect x="${x + q + 0.06}" y="${y + q + 0.06}" width="0.88" height="0.88" rx="0.3"/>`;
  const eye = (x: number, y: number) =>
    `<path fill-rule="evenodd" d="M${x + q + 2} ${y + q}h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Zm0 1a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1Z"/><rect x="${x + q + 2}" y="${y + q + 2}" width="3" height="3" rx="0.9"/>`;
  const eyes = eye(0, 0) + eye(size - 7, 0) + eye(0, size - 7);
  const label = title ? `<title>${title.replace(/[<>&]/g, "")}</title>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="geometricPrecision">${label}<rect width="${total}" height="${total}" rx="1.2" fill="${paper}"/><g fill="${ink}">${body}${eyes}</g></svg>`;
}

async function svgToPng(svg: string, px = 1024): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, px, px);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

function printSvg(svg: string, title: string, caption: string) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;opacity:0";
  document.body.append(frame);
  const doc = frame.contentDocument!;
  const esc = (t: string) => t.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]!);
  doc.open();
  doc.write(
    `<!doctype html><html lang="fr"><head><title>${esc(title)}</title><style>@page{margin:18mm}body{font:14px system-ui,sans-serif;color:#16181d;display:grid;justify-items:center;gap:10mm;padding-top:20mm;text-align:center}svg{width:120mm;height:120mm}h1{font-size:22px;margin:0}p{margin:0;font:13px ui-monospace,monospace;letter-spacing:.06em}</style></head><body><h1>${esc(title)}</h1>${svg}<p>${esc(caption)}</p></body></html>`,
  );
  doc.close();
  frame.contentWindow?.focus();
  frame.contentWindow?.print();
  setTimeout(() => frame.remove(), 1000);
}

export type QrCardProps = {
  /** What the QR code opens (a URL). */
  value: string;
  title: string;
  description?: string;
  /** Short code shown under the QR code, for typing by hand. */
  code?: string;
  /** Error correction: M by default; H survives a damaged print. */
  level?: QrLevel;
  /** Base name for downloaded files. */
  filename?: string;
  className?: string;
};

export function QrCard({ value, title, description, code, level = "M", filename = "qr-code", className }: QrCardProps) {
  const svg = React.useMemo(() => qrSvg(value, { level, title }), [value, level, title]);
  const [large, setLarge] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const qrRef = React.useRef<HTMLButtonElement>(null);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard refused: the link stays visible to copy by hand.
    }
  };

  const actions: { icon: SignIconName; label: string; run: () => void }[] = [
    { icon: "download", label: "SVG", run: () => downloadPdf(new Blob([svg], { type: "image/svg+xml" }), `${filename}.svg`) },
    { icon: "download", label: "PNG", run: () => void svgToPng(svg).then((b) => downloadPdf(b, `${filename}.png`)) },
    { icon: "print", label: "Imprimer", run: () => printSvg(svg, title, code ?? value) },
  ];

  return (
    <div data-slot="qr-card" className={cn("grid w-full max-w-[320px] gap-3 rounded-2xl bg-surface-1 p-3", className)}>
      <button
        ref={qrRef}
        type="button"
        onClick={() => setLarge(true)}
        aria-label={`Afficher en grand : ${title}`}
        className="group/qr relative block overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="block aspect-square w-full [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
        <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-md bg-[#16181d]/80 text-white opacity-0 transition-opacity group-hover/qr:opacity-100 group-focus-visible/qr:opacity-100 motion-reduce:transition-none">
          <SignIcon name="fit" className="size-3.5" />
        </span>
      </button>
      <div className="grid gap-0.5 px-1">
        <p className="text-[14px] font-semibold tracking-[-0.01em]">{title}</p>
        {description && <p className="text-[12.5px] leading-snug text-muted-foreground">{description}</p>}
        {code && (
          <p className="mt-1 font-mono text-[13px] tracking-[0.12em] tabular-nums" data-testid="qr-code-text">
            {code}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={a.run}
            aria-label={a.label === "Imprimer" ? "Imprimer le QR code" : `Télécharger en ${a.label}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-surface-2 px-2.5 text-[12px] font-medium text-muted-foreground transition-colors outline-none hover:bg-surface-3 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SignIcon name={a.icon} className="size-3.5" />
            {a.label}
          </button>
        ))}
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Lien copié" : "Copier le lien"}
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-muted-foreground transition-colors outline-none hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copied ? <SignRosette size={14} animate /> : <SignIcon name="link" className="size-3.5" />}
          {copied ? "Copié" : "Lien"}
        </button>
      </div>
      <span className="sr-only" role="status">
        {copied ? "Lien copié dans le presse-papiers" : ""}
      </span>

      <MorphDialog open={large} onOpenChange={setLarge} originRef={qrRef} title={title} description={description} className="max-w-[min(92vw,620px)]">
        <div className="grid justify-items-center gap-3">
          <span className="block aspect-square w-full max-w-[min(70dvh,540px)] overflow-hidden rounded-xl [&>svg]:size-full" role="img" aria-label={`QR code : ${title}`} dangerouslySetInnerHTML={{ __html: svg }} />
          {code && <p className="font-mono text-[20px] tracking-[0.16em] tabular-nums">{code}</p>}
        </div>
      </MorphDialog>
    </div>
  );
}

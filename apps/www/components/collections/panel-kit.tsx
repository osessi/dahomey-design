"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Segmented } from "@/components/home/segmented";
import { Icon as SiteIcon } from "@/components/site/icons";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { SETUP_HREF } from "@/lib/site/install";

/* Pieces shared by the side panels of the collection pages (icons, logos, flags). */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Keeps Tab inside an open panel: from its last control back to its first, and the reverse
 * (from the panel itself too, which takes the focus when it opens). Escape closes it, and a
 * pointer can still pick another item of the grid beside it.
 */
export function trapTab(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== "Tab") return;
  const box = event.currentTarget;
  const items = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.closest("[hidden], [inert]"));
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === box)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

export type RelatedItem = { key: string; label: string; picture: ReactNode };

/** Neighbours of the item in a panel (same category, region…): a click or Enter opens one in the same panel. */
export function RelatedStrip({ title, items, onPick, testId }: { title: string; items: RelatedItem[]; onPick: (key: string) => void; testId: string }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="mt-5" data-testid={testId}>
      <h3 className="mb-2 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">{title}</h3>
      <ul className="grid grid-cols-4 gap-1.5">
        {items.map((item) => (
          <li key={item.key}>
            <button
              type="button"
              onClick={() => onPick(item.key)}
              title={item.label}
              className="grid aspect-square w-full place-items-center rounded-lg bg-surface-1 p-2 text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
              data-key={item.key}
            >
              {item.picture}
              <span className="sr-only">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Copies text; `copied` names the last thing copied, for a moment. `failed` when the clipboard refuses. */
export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async (key: string, text: string | Promise<string>) => {
    try {
      await navigator.clipboard.writeText(await text);
      setFailed(false);
      setCopied(key);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setFailed(true);
    }
  };
  return { copied, failed, copy };
}

export function download(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A PNG of SVG markup, `width` pixels wide, at the drawing's own proportions. */
export async function downloadPng(filename: string, svg: string, width: number) {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const ratio = image.naturalWidth && image.naturalHeight ? image.naturalHeight / image.naturalWidth : 1;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.max(1, Math.round(width * ratio));
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  await new Promise<void>((resolve) =>
    canvas.toBlob((blob) => {
      if (blob) download(filename, blob);
      resolve();
    }, "image/png"),
  );
}

export function Action({
  children,
  onClick,
  done,
  testId,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  done?: boolean;
  disabled?: boolean;
  testId?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-surface-2 px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
    >
      {children}
      {done && <VerifiedBadge size={14} />}
    </button>
  );
}

export function PanelHeading({ children }: { children: ReactNode }) {
  return <h3 className="text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">{children}</h3>;
}

/** The install command, by registry name or by URL, with its copy button. */
export function InstallBlock({
  command,
  byUrl,
  onByUrl,
  copied,
  onCopy,
  usage,
  note,
}: {
  command: string;
  byUrl: boolean;
  onByUrl: (byUrl: boolean) => void;
  copied: boolean;
  onCopy: () => void;
  usage: string;
  note?: ReactNode;
}) {
  return (
    <>
      <div className="mt-5 mb-2 flex items-center justify-between gap-2">
        <PanelHeading>Installer le composant</PanelHeading>
        <Segmented
          label="Forme de la commande"
          options={[
            { value: "registry", label: "@dahomey", title: "Registre déclaré dans components.json" },
            { value: "url", label: "URL", title: "Adresse complète, sans configuration" },
          ]}
          value={byUrl ? "url" : "registry"}
          onChange={(v) => onByUrl(v === "url")}
        />
      </div>
      <div className="relative rounded-lg bg-surface-1 py-2.5 pr-11 pl-3 font-mono text-xs leading-relaxed break-all">
        <span data-testid="install-command">{command}</span>
        <button
          type="button"
          aria-label={copied ? "Copié" : "Copier la commande"}
          onClick={onCopy}
          className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {copied ? <VerifiedBadge size={14} /> : <SiteIcon name="copy" className="size-3.5" />}
        </button>
      </div>
      {/* Scrolls sideways on narrow screens: focusable, so the keyboard can scroll it too. */}
      <pre
        tabIndex={0}
        role="region"
        aria-label="Exemple d'utilisation"
        className="mt-2 overflow-x-auto rounded-lg bg-surface-1 px-3 py-2.5 font-mono text-xs leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {usage}
      </pre>
      <p className="mt-2 text-xs text-muted-foreground">
        {!byUrl && (
          <>
            La forme @dahomey demande de{" "}
            <a href={SETUP_HREF} className="underline decoration-border underline-offset-2 hover:decoration-foreground">
              déclarer le registre
            </a>{" "}
            une fois.{" "}
          </>
        )}
        {note}
      </p>
    </>
  );
}

/** Reads a count once typing pauses, not at every key. */
export function Announce({ text }: { text: string }) {
  const [said, setSaid] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setSaid(text), 600);
    return () => window.clearTimeout(timer);
  }, [text]);
  return (
    <p className="sr-only" aria-live="polite">
      {said}
    </p>
  );
}

/** The side panel frame: fixed on the right on wide screens, a bottom sheet on phones; Escape closes it, Tab stays inside. */
export function SidePanel({
  label,
  title,
  subtitle,
  testId,
  onClose,
  focusKey,
  children,
}: {
  label: string;
  title: ReactNode;
  subtitle?: ReactNode;
  testId: string;
  onClose: () => void;
  focusKey: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [focusKey]);
  // Focus goes back to what opened the panel.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={label}
      data-testid={testId}
      onKeyDown={(e) => (e.key === "Escape" ? onClose() : trapTab(e))}
      className="fixed inset-x-2 bottom-2 z-40 max-h-[78vh] overflow-y-auto rounded-[14px] bg-[var(--panel)] p-4 shadow-[0_18px_48px_rgb(0_0_0/0.3)] ring-1 ring-border outline-none lg:inset-x-auto lg:top-[70px] lg:right-2.5 lg:bottom-2.5 lg:max-h-none lg:w-[360px]"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold tracking-[-0.02em]">{title}</h2>
          {subtitle && <p className="truncate font-mono text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <button
          type="button"
          aria-label="Fermer le panneau"
          onClick={onClose}
          className="grid size-8 shrink-0 place-items-center rounded-md text-[var(--faint)] transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <SiteIcon name="close" />
        </button>
      </div>
      {children}
    </div>
  );
}

/** A filter row of the collection column: label, count, pressed state. */
export function FilterRow({
  active,
  onClick,
  label,
  count,
  testId,
  disabled,
}: {
  active: boolean;
  onClick: () => void;
  label: ReactNode;
  count: number;
  testId?: string;
  disabled?: boolean;
}) {
  return (
    <li className="shrink-0 lg:min-w-0">
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        data-testid={testId}
        disabled={disabled}
        className={
          "flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 " +
          (active ? "dahomey-silver bg-surface-2 font-medium text-foreground" : "text-muted-foreground hover:bg-surface-1 hover:text-foreground")
        }
      >
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="font-mono text-[11px] text-[var(--faint)]" data-testid={testId ? `${testId}-count` : undefined}>
          {new Intl.NumberFormat("fr-FR").format(count)}
        </span>
      </button>
    </li>
  );
}

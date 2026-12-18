"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RelatedStrip, trapTab, type RelatedItem } from "@/components/collections/panel-kit";
import { Segmented } from "@/components/home/segmented";
import { Icon as SiteIcon } from "@/components/site/icons";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { DEFAULT_ICON_STYLE, iconCapabilities, type IconData, type IconStyle } from "@/lib/icon-engine";
import { iconInstallCommand, iconReact, iconSvg, iconUsage, type IconRef } from "@/lib/icons/export";
import { iconLabel, type IconCategory } from "@/lib/icons/types";
import { SETUP_HREF } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { Icon } from "@/registry/dahomey/ui/icon";
import { useIconColors } from "./use-icon-colors";

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1800);
    } catch {
      // Clipboard refused: nothing to confirm.
    }
  };
  return { copied, copy };
}

function download(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function downloadPng(filename: string, svg: string, size: number) {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas.getContext("2d")?.drawImage(image, 0, 0, size, size);
  canvas.toBlob((blob) => blob && download(filename, blob), "image/png");
}

function Action({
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

/** Side panel of the selected icon: large preview, source, licence, copy and download. */
export function IconPanel({
  icon,
  data,
  category,
  style,
  related = [],
  onPick,
  onClose,
}: {
  icon: IconRef;
  data: IconData | undefined;
  category: IconCategory | undefined;
  style: IconStyle;
  /** Icons of the same category and set, opened in this panel when picked. */
  related?: RelatedItem[];
  onPick?: (id: string) => void;
  onClose: () => void;
}) {
  const colors = useIconColors();
  const { copied, copy } = useCopy();
  const panelRef = useRef<HTMLDivElement>(null);
  const caps = data ? iconCapabilities(data) : null;
  const ignored = caps ? [!caps.line && "la ligne", !caps.corners && "les coins"].filter(Boolean) : [];
  const [byUrl, setByUrl] = useState(false);
  const command = iconInstallCommand(icon.id, { url: byUrl });
  const usage = iconUsage(icon, style, DEFAULT_ICON_STYLE);
  const svg = () => (data ? iconSvg(icon, data, style, colors) : "");

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, [icon.id]);

  // Focus goes back to what opened the panel (the tile, when still in the DOM).
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const id = icon.id;
    return () => {
      const target = opener?.isConnected ? opener : document.querySelector<HTMLElement>(`[data-icon="${id}"]`);
      target?.focus({ preventScroll: true });
    };
    // Only on open and close: switching icons keeps the first opener.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-label={`Icône ${iconLabel(icon.name)}`}
      data-testid="icon-panel"
      onKeyDown={(e) => (e.key === "Escape" ? onClose() : trapTab(e))}
      className="fixed inset-x-2 bottom-2 z-40 max-h-[78vh] overflow-y-auto rounded-[14px] bg-[var(--panel)] p-4 shadow-[0_18px_48px_rgb(0_0_0/0.3)] ring-1 ring-border outline-none lg:inset-x-auto lg:top-[70px] lg:right-2.5 lg:bottom-2.5 lg:max-h-none lg:w-[360px]"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold tracking-[-0.02em]">{iconLabel(icon.name)}</h2>
          <p className="truncate font-mono text-xs text-muted-foreground">{icon.id}</p>
        </div>
        <button
          type="button"
          aria-label="Fermer le panneau"
          onClick={onClose}
          className="grid size-8 place-items-center rounded-md text-[var(--faint)] transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <SiteIcon name="close" />
        </button>
      </div>

      <div
        className="mt-4 grid aspect-[4/3] place-items-center rounded-xl bg-surface-1 text-foreground"
        data-testid="icon-preview"
      >
        {data ? <Icon icon={data} {...style} size={112} title={iconLabel(icon.name)} /> : null}
      </div>

      <dl className="mt-4 grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[13px]">
        <dt className="text-[var(--faint)]">Jeu</dt>
        <dd>
          <a href={icon.set.url} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
            {icon.set.name}
          </a>
        </dd>
        <dt className="text-[var(--faint)]">Licence</dt>
        <dd>
          <a href={icon.set.licenseUrl} target="_blank" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
            {icon.set.license}
          </a>
          <span className="block truncate text-xs text-muted-foreground" title={icon.set.copyright}>
            {icon.set.copyright.replace(/^Copyright \(c\) /, "© ")}
          </span>
        </dd>
        {category && (
          <>
            <dt className="text-[var(--faint)]">Catégorie</dt>
            <dd>{category.fr}</dd>
          </>
        )}
      </dl>
      {ignored.length > 0 && (
        <p className="mt-3 rounded-lg bg-surface-1 px-3 py-2 text-xs text-muted-foreground">
          Ce jeu est dessiné en formes pleines : {ignored.join(" et ")} ne s&apos;y appliquent pas
          {caps?.weight ? ", la graisse passe par ses trois graisses (fine, normale, grasse)." : "."}
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Action testId="copy-svg" disabled={!data} done={copied === "svg"} onClick={() => copy("svg", svg())}>
          <SiteIcon name="copy" className="size-3.5" />
          {copied === "svg" ? "Copié" : "Copier le SVG"}
        </Action>
        <Action
          testId="copy-react"
          disabled={!data}
          done={copied === "react"}
          onClick={() => data && copy("react", iconReact(icon, data, style, colors))}
        >
          <SiteIcon name="copy" className="size-3.5" />
          {copied === "react" ? "Copié" : "Copier en React"}
        </Action>
        <Action disabled={!data} onClick={() => download(`${icon.id}.svg`, new Blob([svg()], { type: "image/svg+xml" }))}>
          <SiteIcon name="arrow" className="size-3.5 rotate-90" />
          SVG
        </Action>
        <Action
          disabled={!data}
          // An image has no text colour: currentColor becomes the theme's.
          onClick={() => void downloadPng(`${icon.id}.png`, svg().replaceAll("currentColor", colors.foreground), 512)}
        >
          <SiteIcon name="arrow" className="size-3.5 rotate-90" />
          PNG 512 px
        </Action>
      </div>

      <div className="mt-5 mb-2 flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">Installer le composant</h3>
        <Segmented
          label="Forme de la commande"
          className="shrink-0"
          options={[
            { value: "registry", label: "@dahomey", title: "Registre déclaré dans components.json" },
            { value: "url", label: "URL", title: "Adresse complète, sans configuration" },
          ]}
          value={byUrl ? "url" : "registry"}
          onChange={(v) => setByUrl(v === "url")}
        />
      </div>
      <div className="relative rounded-lg bg-surface-1 py-2.5 pr-11 pl-3 font-mono text-xs leading-relaxed break-all">
        <span data-testid="install-command">{command}</span>
        <button
          type="button"
          aria-label={copied === "cmd" ? "Copié" : "Copier la commande"}
          onClick={() => copy("cmd", command)}
          className={cn(
            "absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground",
          )}
        >
          {copied === "cmd" ? <VerifiedBadge size={14} /> : <SiteIcon name="copy" className="size-3.5" />}
        </button>
      </div>
      <pre
        tabIndex={0}
        aria-label="Utilisation"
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
        Le composant suit les mêmes styles, en props ou pour toute une zone avec <code className="font-mono">IconStyleProvider</code>.
      </p>
      {onPick && <RelatedStrip title="Dans la même catégorie" items={related} onPick={onPick} testId="icon-related" />}
    </div>
  );
}

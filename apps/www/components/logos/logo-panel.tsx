"use client";

import { useMemo, useState } from "react";
import { Action, download, downloadPng, InstallBlock, RelatedStrip, SidePanel, useCopy } from "@/components/collections/panel-kit";
import { nearest } from "@/lib/collections/related";
import { Icon as SiteIcon } from "@/components/site/icons";
import { fetchLogoSvg } from "@/lib/logos/data";
import { componentName, logoFileUrl, logoInstallCommand, logoItemName, logoUsage } from "@/lib/logos/export";
import { logoFile, logoSvgPath, upstreamUrls, type LogoEntry, type LogoIndex, type LogoKind, type LogoTheme } from "@/lib/logos/types";
import { LOGO_BACKGROUNDS, shownFile } from "./logo-filters";

const link = "underline decoration-border underline-offset-2 hover:decoration-foreground";

/** The React source of a logo, from its registry item (the same file the CLI installs). */
async function reactSource(slug: string): Promise<string> {
  const response = await fetch(`/r/${logoItemName(slug)}.json`);
  if (!response.ok) throw new Error(`${slug}: ${response.status}`);
  const item = (await response.json()) as { files: { content: string }[] };
  return item.files[0].content;
}

/** Side panel of a logo: both themes, sizes, source and guidelines, copy, download and install. */
export function LogoPanel({
  index,
  logo,
  kind: wanted,
  theme,
  onPick,
  onClose,
}: {
  index: LogoIndex;
  logo: LogoEntry;
  kind: LogoKind;
  theme: LogoTheme;
  /** Opens another logo (a neighbour of the same category) in this panel. */
  onPick?: (slug: string) => void;
  onClose: () => void;
}) {
  const { copied, failed, copy } = useCopy();
  const [byUrl, setByUrl] = useState(false);
  const kind: LogoKind = wanted === "wordmark" && logo.wordmark ? "wordmark" : "icon";
  const file = shownFile(logo, kind, theme);
  const form = kind === "icon" ? logo.icon : logo.wordmark;
  const source = index.sources[logo.source];
  const command = logoInstallCommand(logo.slug, { url: byUrl });
  const cats = logo.cats.map((c) => index.categories[c]?.fr).filter(Boolean);
  // Logos of its first category, around it in the catalogue's order.
  const related = useMemo(() => {
    const cat = logo.cats[0];
    return cat === undefined ? [] : nearest(index.logos.filter((l) => l.cats[0] === cat), logo, 8);
  }, [index, logo]);

  return (
    <SidePanel label={`Logo ${logo.title}`} title={logo.title} subtitle={logo.subtitle ? `${logo.subtitle} · ${logoItemName(logo.slug)}` : logoItemName(logo.slug)} testId="logo-panel" onClose={onClose} focusKey={logo.slug}>
      <div className="mt-4 grid grid-cols-2 gap-2" data-testid="logo-previews">
        {(["light", "dark"] as const).map((t) => (
          <figure key={t} className="grid aspect-[4/3] place-items-center rounded-xl p-4" style={{ background: LOGO_BACKGROUNDS[t] }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
            <img src={logoSvgPath(logoFile(logo, kind, t)!)} alt={`${logo.title}, fond ${t === "light" ? "clair" : "sombre"}`} className="max-h-16 max-w-full object-contain" />
            <figcaption className={t === "dark" ? "text-[11px] text-[#9da095]" : "text-[11px] text-[#5d5f57]"}>
              {form === 2 ? (t === "light" ? "Version claire" : "Version sombre") : t === "light" ? "Fond clair" : "Fond sombre"}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-2 flex items-end justify-center gap-4 rounded-xl bg-surface-1 px-3 py-3" aria-label="Tailles" role="group">
        {[16, 24, 32, 48].map((size) => (
          <span key={size} className="grid justify-items-center gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
            <img src={logoSvgPath(file)} alt="" style={{ height: size, width: kind === "wordmark" ? "auto" : size }} className="object-contain" />
            <span className="font-mono text-[10px] text-[var(--faint)]">{size}</span>
          </span>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[13px]">
        {logo.url && (
          <>
            <dt className="text-[var(--faint)]">Site</dt>
            <dd className="truncate">
              <a href={logo.url} target="_blank" rel="noreferrer" className={link}>
                {logo.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </a>
            </dd>
          </>
        )}
        {logo.guidelines && (
          <>
            <dt className="text-[var(--faint)]">Charte</dt>
            <dd className="truncate">
              <a href={logo.guidelines} target="_blank" rel="noreferrer" className={link} data-testid="logo-guidelines">
                Règles d&apos;usage de la marque
              </a>
            </dd>
          </>
        )}
        <dt className="text-[var(--faint)]">Source</dt>
        <dd className="min-w-0">
          <a href={source.url} target="_blank" rel="noreferrer" className={link}>
            {source.name}
          </a>{" "}
          <span className="text-muted-foreground">
            ({source.license}
            {logo.license ? `, fichiers ${logo.license.file === "public-domain" ? "domaine public" : logo.license.file}` : ""})
          </span>
          <ul className="mt-0.5 grid gap-0.5" data-testid="logo-sources">
            {upstreamUrls(index, logo).map((u) => (
              <li key={u} className="truncate text-xs">
                <a href={u} target="_blank" rel="noreferrer" className={link}>
                  {u.split("/").pop()}
                </a>
              </li>
            ))}
          </ul>
        </dd>
        {cats.length > 0 && (
          <>
            <dt className="text-[var(--faint)]">Catégories</dt>
            <dd>{cats.join(", ")}</dd>
          </>
        )}
      </dl>
      <p className="mt-3 rounded-lg bg-surface-1 px-3 py-2 text-xs text-muted-foreground">
        {logo.title} est une marque de son propriétaire. Utilise ce logo pour désigner la marque, sans le modifier
        {logo.guidelines ? ", en suivant ses règles d'usage" : ""}.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Action testId="copy-svg" done={copied === "svg"} onClick={() => copy("svg", fetchLogoSvg(file))}>
          <SiteIcon name="copy" className="size-3.5" />
          {copied === "svg" ? "Copié" : "Copier le SVG"}
        </Action>
        <Action testId="copy-react" done={copied === "react"} onClick={() => copy("react", reactSource(logo.slug))}>
          <SiteIcon name="copy" className="size-3.5" />
          {copied === "react" ? "Copié" : "Copier en React"}
        </Action>
        <Action testId="copy-url" done={copied === "url"} onClick={() => copy("url", logoFileUrl(file))}>
          <SiteIcon name="copy" className="size-3.5" />
          {copied === "url" ? "Copié" : "Copier l'URL"}
        </Action>
        <Action onClick={() => void fetchLogoSvg(file).then((svg) => download(`${file}.svg`, new Blob([svg], { type: "image/svg+xml" })))}>
          <SiteIcon name="arrow" className="size-3.5 rotate-90" />
          SVG
        </Action>
        <Action onClick={() => void fetchLogoSvg(file).then((svg) => downloadPng(`${file}.png`, svg, 512))}>
          <SiteIcon name="arrow" className="size-3.5 rotate-90" />
          PNG 512 px
        </Action>
      </div>
      {failed && (
        <p role="status" className="mt-2 text-xs text-muted-foreground">
          Copie impossible : le presse-papiers est refusé.
        </p>
      )}

      <InstallBlock
        command={command}
        byUrl={byUrl}
        onByUrl={setByUrl}
        copied={copied === "cmd"}
        onCopy={() => copy("cmd", command)}
        usage={logoUsage(logo, kind)}
        note={
          <>
            Le fichier exporte <code className="font-mono">{componentName(logo, "icon")}</code>
            {logo.wordmark ? (
              <>
                {" "}
                et <code className="font-mono">{componentName(logo, "wordmark")}</code>
              </>
            ) : null}
            {logo.icon === 2 || logo.wordmark === 2 ? ", qui suivent la classe .dark de la page." : "."}
          </>
        }
      />
      {onPick && (
        <RelatedStrip
          title="Dans la même catégorie"
          testId="logo-related"
          onPick={onPick}
          items={related.map((l) => ({
            key: l.slug,
            label: l.title,
            // eslint-disable-next-line @next/next/no-img-element -- static SVG
            picture: <img src={logoSvgPath(shownFile(l, "icon", theme))} alt="" loading="lazy" className="max-h-7 max-w-full object-contain" />,
          }))}
        />
      )}
    </SidePanel>
  );
}

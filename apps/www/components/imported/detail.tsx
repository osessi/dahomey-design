"use client";

import { useTranslations } from "next-intl";
import { useLabel } from "@/i18n/labels";
import { Link } from "@/i18n/navigation";
import * as React from "react";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { CodeView } from "@/components/site/code-view";
import { CopyButton } from "@/components/site/copy-button";
import type { CodeLine } from "@/components/site/highlight";
import { importedHref } from "@/lib/imported/href";
import type { ImportedItem, ImportedMeta } from "@/lib/imported/types";
import { installCommand, PACKAGE_MANAGERS, SETUP_HREF, type PackageManager } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";
import { ROW } from "./catalogue";
import { Credit, Notice } from "./credit";
import { LivePreview } from "./live-preview";

export type DetailFile = { name: string; target: string; content: string; lines: CodeLine[] };
/** What an item page needs of its source: the catalogue without the other items' details. */
export type DetailMeta = Omit<ImportedMeta, "items"> & { siblings: Pick<ImportedItem, "slug" | "title" | "category">[] };

const block = "relative rounded-[10px] bg-surface-2 font-mono text-[13px] leading-[1.7]";
const STAGE = { sm: "h-[300px]", md: "h-[360px]", lg: "h-[520px]" } as const;

/** One imported item: live, then install, code, what it installs with it, and where it comes from. */
export function ImportedDetail({ meta, item, files }: { meta: DetailMeta; item: ImportedItem; files: DetailFile[] }) {
  const same = meta.siblings.filter((s) => s.category === item.category);
  const index = same.findIndex((s) => s.slug === item.slug);
  const prev = same[(index - 1 + same.length) % same.length];
  const next = same[(index + 1) % same.length];
  const categoryLabel = meta.categories.find((c) => c.id === item.category)?.label ?? "";
  const t = useTranslations("collection");
  const tr = useLabel();
  const needs = item.needs.map((slug) => meta.siblings.find((s) => s.slug === slug)).filter((s) => s !== undefined);

  return (
    <CatalogLayout
      className="dh-item"
      panel={
        <CollectionPanel title="Catégories" summary={categoryLabel} footer={<Credit meta={meta} compact />}>
          <ul className="grid gap-px" aria-label={tr("Catégories")}>
            <li>
              <Link href={importedHref(meta.page.route)} className={ROW}>
                <span className="flex-1">{tr("Toutes")}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{meta.count}</span>
              </Link>
            </li>
            {meta.categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`${importedHref(meta.page.route)}?categorie=${c.id}`}
                  data-testid={`imported-category-${c.id}`}
                  className={cn(ROW, c.id === item.category && "font-medium text-foreground")}
                >
                  <span className="min-w-0 flex-1 truncate">{tr(c.label)}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </CollectionPanel>
      }
    >
      <p className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
        {tr(meta.page.title)} · {tr(categoryLabel)} · @dahomey/{item.name}
      </p>
      <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.03em]">{item.title}</h1>
      {item.description && <p className="mt-1.5 max-w-[700px] text-muted-foreground">{item.description}</p>}
      {meta.page.notice && <Notice notice={meta.page.notice} className="mt-4" />}

      <section aria-label={t("preview")} className="mt-5 rounded-xl bg-surface-1 p-1.5">
        <LivePreview
          source={meta.id}
          slug={item.slug}
          title={item.title}
          props={{ ...meta.preview.props, ...meta.preview.detailProps, ...meta.preview.perItem?.[item.slug] }}
          interactive={meta.preview.interactive}
          width={meta.preview.categoryWidth?.[item.category] ?? meta.preview.width}
        frame={meta.preview.categoryFrame?.[item.category] ?? meta.preview.frame}
        missingLabel={item.preview === false ? t("noPreview") : undefined}
          className={cn(STAGE[meta.preview.categorySize?.[item.category] ?? meta.preview.size ?? "md"], meta.preview.className)}
        />
      </section>

      <Section id="installation" title={t("installation")}>
        <Install name={item.name} files={files} />
        {(needs.length > 0 || item.dependencies.length > 0) && (
          <p className="mt-2.5 text-xs text-muted-foreground">
            {t("alsoInstalls")}{" "}
            {needs.map((n, i) => (
              <React.Fragment key={n.slug}>
                {i > 0 && ", "}
                <Link href={importedHref(meta.page.route, n.slug)} className="text-foreground underline underline-offset-4">
                  {n.title}
                </Link>
              </React.Fragment>
            ))}
            {needs.length > 0 && item.dependencies.length > 0 && t("andDeps")}
            {item.dependencies.length > 0 && <span className="font-mono">{item.dependencies.join(", ")}</span>}.
          </p>
        )}
      </Section>

      <Section id="licence" title={t("origin")}>
        {/* A page gathering several libraries credits each item with its own library only. */}
        <Credit meta={meta.credits?.find((c) => c.name === item.credit) ?? meta} />
      </Section>

      <nav aria-label={t("others")} className="mt-10 flex justify-between gap-3 text-sm">
        <Link href={importedHref(meta.page.route, prev.slug)} className="min-w-0 truncate rounded-md bg-surface-1 px-3 py-2 text-muted-foreground hover:text-foreground">
          <span aria-hidden="true" className="inline-block rtl:-scale-x-100">←</span> {prev.title}
        </Link>
        <Link href={importedHref(meta.page.route, next.slug)} className="min-w-0 truncate rounded-md bg-surface-1 px-3 py-2 text-end text-muted-foreground hover:text-foreground">
          {next.title} <span aria-hidden="true" className="inline-block rtl:-scale-x-100">→</span>
        </Link>
      </nav>
    </CatalogLayout>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-10">
      <h2 id={`${id}-title`} className="mb-3 text-[20px] font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Install({ name, files }: { name: string; files: DetailFile[] }) {
  const t = useTranslations("installTabs");
  const [tab, setTab] = React.useState("cli");
  const [pm, setPm] = React.useState<PackageManager>("pnpm");
  const [byUrl, setByUrl] = React.useState(false);
  const [fileIndex, setFileIndex] = React.useState(0);
  const command = installCommand(pm, name, { url: byUrl });
  const file = files[fileIndex] ?? files[0];

  return (
    <div className="overflow-hidden rounded-[14px] bg-surface-1">
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <div className="flex flex-wrap items-center gap-1 p-2">
          <TabsList className="dh-card-tabs" aria-label={t("label")}>
            <TabsTrigger value="cli">{t("cli")}</TabsTrigger>
            <TabsTrigger value="code">{t("code")}</TabsTrigger>
          </TabsList>
          {tab === "cli" && <Pills label={t("packageManager")} options={PACKAGE_MANAGERS} value={pm} onChange={setPm} />}
          {tab === "code" && files.length > 1 && (
            <Pills label={t("file")} options={files.map((f) => f.name)} value={file.name} onChange={(n) => setFileIndex(files.findIndex((f) => f.name === n))} />
          )}
        </div>
        <TabsContent value="cli" className="rounded-none">
          <div dir="ltr" className={cn(block, "mx-2 mb-2 flex min-h-16 items-center py-[18px] pr-28 pl-5")}>
            <p data-testid="imported-install" tabIndex={0} className="min-w-0 overflow-x-auto rounded-sm whitespace-nowrap outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring">
              <span className="hl-t select-none">$ </span>
              {command}
            </p>
            <CopyButton text={command} label={t("copyCommand")} className="absolute top-3 right-3" />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-1 pb-3 text-xs text-muted-foreground">
            {byUrl ? (
              <span>{t("urlWorks")}</span>
            ) : (
              <span>
                {t.rich("firstTime", {
                  link: (chunks) => (
                    <Link href={SETUP_HREF} className="underline underline-offset-4">
                      {chunks}
                    </Link>
                  ),
                })}
              </span>
            )}
            <button
              type="button"
              aria-pressed={byUrl}
              onClick={() => setByUrl((b) => !b)}
              className="ms-auto rounded-md bg-surface-2 px-2 py-1 font-mono text-[11px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-surface-3 aria-pressed:text-foreground"
            >
              {t("fullUrlShort")}
            </button>
          </div>
        </TabsContent>
        <TabsContent value="code" className="rounded-none">
          <p className="px-4 pb-2 font-mono text-xs text-muted-foreground" data-testid="imported-file-target">
            {file.target}
          </p>
          <div dir="ltr" className={cn(block, "mx-2 mb-2 py-[18px]")}>
            <div tabIndex={0} role="region" aria-label={t("codeOf", { file: file.target })} className="max-h-[460px] overflow-auto rounded-sm pr-24 pl-5 outline-none focus-visible:outline-2 focus-visible:outline-ring">
              <CodeView lines={file.lines} />
            </div>
            <CopyButton text={file.content} label={t("copyFile", { file: file.target })} className="absolute top-3 right-3" />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Pills<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="ml-auto flex flex-wrap gap-0.5 rounded-md bg-surface-2 p-[3px]">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="h-6 cursor-pointer rounded-[5px] px-2 font-mono text-xs text-(--faint) transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-surface-3 aria-pressed:text-foreground"
        >
          {option}
        </button>
      ))}
    </div>
  );
}

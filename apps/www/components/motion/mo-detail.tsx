"use client";

import { Link } from "@/i18n/navigation";
import * as React from "react";
import { CodeView } from "@/components/site/code-view";
import { CopyButton } from "@/components/site/copy-button";
import { MOTION_ANIMATIONS, MOTION_FAMILIES, MOTION_FAMILY_LABELS, MOTION_ITEMS } from "@/lib/motion/meta";
import type { MotionFile } from "@/lib/motion/source";
import { installCommand, PACKAGE_MANAGERS, SETUP_HREF, type PackageManager } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";
import { familyCount, MoShell, ROW } from "./mo-panel";
import { MoStage } from "./mo-stage";

const block = "relative rounded-[10px] bg-surface-2 font-mono text-[13px] leading-[1.7]";

/** One motion item: live and replayable, then install, code, example, API and accessibility. */
export function MoDetail({ slug, files, demo, children }: { slug: string; files: MotionFile[]; demo: MotionFile; children?: React.ReactNode }) {
  const item = MOTION_ITEMS.find((i) => i.slug === slug)!;
  const list = item.family ? MOTION_ANIMATIONS : MOTION_ITEMS.filter((i) => i.family === null);
  const index = list.indexOf(item);
  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];
  const needs = item.needs.map((n) => MOTION_ITEMS.find((i) => i.slug === n)!);

  return (
    <MoShell
      current={slug}
      summary={item.family ? MOTION_FAMILY_LABELS[item.family] : "Fondations"}
      side={
        <ul className="grid gap-px" aria-label="Familles">
          <li>
            <Link href="/animations" className={ROW}>
              <span className="flex-1">Toutes</span>
              <span className="font-mono text-[11px] text-muted-foreground">{MOTION_ANIMATIONS.length}</span>
            </Link>
          </li>
          {MOTION_FAMILIES.map((family) => (
            <li key={family}>
              <Link
                href={`/animations?famille=${family}`}
                data-testid={`mo-family-${family}`}
                className={cn(ROW, family === item.family && "font-medium text-foreground")}
              >
                <span className="min-w-0 flex-1 truncate">{MOTION_FAMILY_LABELS[family]}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{familyCount(family)}</span>
              </Link>
              {family === item.family && (
                <ul className="mt-px mb-1 grid gap-px pl-3" aria-label={`Animations : ${MOTION_FAMILY_LABELS[family]}`}>
                  {MOTION_ANIMATIONS.filter((i) => i.family === family).map((i) => (
                    <li key={i.slug}>
                      <Link
                        href={`/animations/${i.slug}`}
                        aria-current={i.slug === slug ? "page" : undefined}
                        className={cn(ROW, "text-[13px] aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground")}
                      >
                        <span className="truncate">{i.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      }
    >
      <p className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
        {item.family ? MOTION_FAMILY_LABELS[item.family] : "Fondations"} · @dahomey/{slug}
      </p>
      <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.03em]">{item.title}</h1>
      <p className="mt-1.5 max-w-[700px] text-muted-foreground">{item.lead}</p>

      <section aria-label="Aperçu" className="mt-5 rounded-xl bg-surface-1 p-1.5">
        <MoStage slug={slug} title={item.title} large />
      </section>

      <Section id="installation" title="Installation">
        <Install slug={slug} files={files} />
        {needs.length > 0 && (
          <p className="mt-2.5 text-xs text-muted-foreground">
            Installe aussi, automatiquement :{" "}
            {needs.map((n, i) => (
              <React.Fragment key={n.slug}>
                {i > 0 && ", "}
                <Link href={`/animations/${n.slug}`} className="text-foreground underline underline-offset-4">
                  {n.title}
                </Link>
              </React.Fragment>
            ))}
            {files.length > 1 ? `, et ${files.slice(1).map((f) => f.name).join(", ")}` : ""}.
          </p>
        )}
      </Section>

      <Section id="exemple" title="Exemple" sub="Le code de la démo ci-dessus.">
        <div className={cn(block, "py-4")}>
          <div tabIndex={0} role="region" aria-label="Code de l'exemple" className="max-h-[420px] overflow-auto rounded-sm pr-24 pl-5 outline-none focus-visible:outline-2 focus-visible:outline-ring">
            <CodeView lines={demo.lines} />
          </div>
          <CopyButton text={demo.content} label="Copier l'exemple" className="absolute top-3 right-3" />
        </div>
      </Section>

      {children}

      {item.origin && <p className="mt-10 text-xs text-muted-foreground">{item.origin} Licence et avis complets dans THIRD_PARTY.md.</p>}

      <nav aria-label="Autres animations" className="mt-8 flex justify-between gap-3 text-sm">
        <Link href={`/animations/${prev.slug}`} className="rounded-md bg-surface-1 px-3 py-2 text-muted-foreground hover:text-foreground">
          ← {prev.title}
        </Link>
        <Link href={`/animations/${next.slug}`} className="rounded-md bg-surface-1 px-3 py-2 text-right text-muted-foreground hover:text-foreground">
          {next.title} →
        </Link>
      </nav>
    </MoShell>
  );
}

function Section({ id, title, sub, children }: { id: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-10">
      <h2 id={`${id}-title`} className="mb-1 text-[20px] font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      {sub && <p className="mb-3 text-sm text-muted-foreground">{sub}</p>}
      {!sub && <div className="mb-3" />}
      {children}
    </section>
  );
}

function Install({ slug, files }: { slug: string; files: MotionFile[] }) {
  const [tab, setTab] = React.useState("cli");
  const [pm, setPm] = React.useState<PackageManager>("pnpm");
  const [byUrl, setByUrl] = React.useState(false);
  const [fileIndex, setFileIndex] = React.useState(0);
  const command = installCommand(pm, slug, { url: byUrl });
  const file = files[fileIndex] ?? files[0];

  return (
    <div className="overflow-hidden rounded-[14px] bg-surface-1">
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <div className="flex flex-wrap items-center gap-1 p-2">
          <TabsList className="dh-card-tabs" aria-label="Installation">
            <TabsTrigger value="cli">Commande</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
          {tab === "cli" && <Pills label="Gestionnaire de paquets" options={PACKAGE_MANAGERS} value={pm} onChange={setPm} />}
          {tab === "code" && files.length > 1 && (
            <Pills label="Fichier" options={files.map((f) => f.name)} value={file.name} onChange={(name) => setFileIndex(files.findIndex((f) => f.name === name))} />
          )}
        </div>
        <TabsContent value="cli" className="rounded-none">
          <div className={cn(block, "mx-2 mb-2 flex min-h-16 items-center py-[18px] pr-28 pl-5")}>
            <p data-testid="mo-install" tabIndex={0} className="min-w-0 overflow-x-auto whitespace-nowrap rounded-sm outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring">
              <span className="hl-t select-none">$ </span>
              {command}
            </p>
            <CopyButton text={command} label="Copier la commande" className="absolute top-3 right-3" />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-1 pb-3 text-xs text-muted-foreground">
            {byUrl ? (
              <span>L&apos;URL complète marche dans tout projet shadcn, sans configuration.</span>
            ) : (
              <span>
                Première fois ?{" "}
                <Link href={SETUP_HREF} className="underline underline-offset-4">
                  Déclare le registre @dahomey
                </Link>{" "}
                dans components.json.
              </span>
            )}
            <button
              type="button"
              aria-pressed={byUrl}
              onClick={() => setByUrl((b) => !b)}
              className="ml-auto rounded-md bg-surface-2 px-2 py-1 font-mono text-[11px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-surface-3 aria-pressed:text-foreground"
            >
              URL complète
            </button>
          </div>
        </TabsContent>
        <TabsContent value="code" className="rounded-none">
          <p className="px-4 pb-2 font-mono text-xs text-muted-foreground" data-testid="mo-file-target">
            {file.target}
          </p>
          <div className={cn(block, "mx-2 mb-2 py-[18px]")}>
            <div tabIndex={0} role="region" aria-label={`Code de ${file.target}`} className="max-h-[460px] overflow-auto rounded-sm pr-24 pl-5 outline-none focus-visible:outline-2 focus-visible:outline-ring">
              <CodeView lines={file.lines} />
            </div>
            <CopyButton text={file.content} label={`Copier ${file.target}`} className="absolute top-3 right-3" />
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

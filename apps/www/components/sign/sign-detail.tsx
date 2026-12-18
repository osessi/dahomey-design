"use client";

import { Link } from "@/i18n/navigation";
import * as React from "react";
import { CodeView } from "@/components/site/code-view";
import { CopyButton } from "@/components/site/copy-button";
import { SIGN_COMPONENTS, SIGN_FAMILY_LABELS, SIGN_ITEMS } from "@/lib/sign/meta";
import type { SignFile } from "@/lib/sign/source";
import { installCommand, PACKAGE_MANAGERS, SETUP_HREF, type PackageManager } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";
import { SignShell } from "./sign-shell";
import { SignStage } from "./sign-stage";

const block = "relative rounded-[10px] bg-surface-2 font-mono text-[13px] leading-[1.7]";
const HEIGHTS: Record<string, number> = { "signing-flow": 660, "pdf-viewer": 600, "pdf-field-editor": 640, "attendance-sheet": 560, "envelope-status": 520 };

/** One signature item: live, then install, code, example, API and accessibility. */
export function SignDetail({ slug, files, demo, children }: { slug: string; files: SignFile[]; demo: SignFile | null; children?: React.ReactNode }) {
  const item = SIGN_ITEMS.find((i) => i.slug === slug)!;
  const list = item.family ? SIGN_COMPONENTS : SIGN_ITEMS;
  const index = list.indexOf(item);
  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];
  const needs = item.needs.map((n) => SIGN_ITEMS.find((i) => i.slug === n)!);

  return (
    <SignShell current={slug}>
      <p className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
        {item.family ? SIGN_FAMILY_LABELS[item.family] : "Socle"} · @dahomey/{slug}
      </p>
      <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.03em]">{item.title}</h1>
      <p className="mt-1.5 max-w-[720px] text-muted-foreground">{item.lead}</p>

      {demo && (
        <section aria-label="Aperçu" className="mt-5">
          <SignStage slug={slug} minHeight={HEIGHTS[slug] ?? 420} />
        </section>
      )}

      <Section id="installation" title="Installation">
        <Install slug={slug} files={files} />
        <p className="mt-2.5 text-xs text-muted-foreground">
          {needs.length > 0 && (
            <>
              Installe aussi, automatiquement :{" "}
              {needs.map((n, i) => (
                <React.Fragment key={n.slug}>
                  {i > 0 && ", "}
                  <Link href={`/signature/${n.slug}`} className="text-foreground underline underline-offset-4">
                    {n.title}
                  </Link>
                </React.Fragment>
              ))}
              {item.uses.length ? `, et ${item.uses.join(", ")}` : ""}.{" "}
            </>
          )}
          {item.dependencies.length > 0 && <>Paquets : {item.dependencies.join(", ")}.</>}
        </p>
      </Section>

      {demo && (
        <Section id="exemple" title="Exemple" sub="Le code de la démo ci-dessus.">
          <div className={cn(block, "py-4")}>
            <div tabIndex={0} role="region" aria-label={`Exemple : ${demo.name}`} className="max-h-[440px] overflow-auto rounded-sm pr-24 pl-5 outline-none focus-visible:outline-2 focus-visible:outline-ring">
              <CodeView lines={demo.lines} />
            </div>
            <CopyButton text={demo.content} label="Copier l'exemple" className="absolute top-3 right-3" />
          </div>
        </Section>
      )}

      {children}

      <nav aria-label="Autres composants" className="mt-10 flex justify-between gap-3 text-sm">
        <Link href={`/signature/${prev.slug}`} className="rounded-md bg-surface-1 px-3 py-2 text-muted-foreground hover:text-foreground">
          ← {prev.title}
        </Link>
        <Link href={`/signature/${next.slug}`} className="rounded-md bg-surface-1 px-3 py-2 text-right text-muted-foreground hover:text-foreground">
          {next.title} →
        </Link>
      </nav>
    </SignShell>
  );
}

function Section({ id, title, sub, children }: { id: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-10">
      <h2 id={`${id}-title`} className="mb-1 text-[20px] font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      {sub ? <p className="mb-3 text-sm text-muted-foreground">{sub}</p> : <div className="mb-3" />}
      {children}
    </section>
  );
}

function Install({ slug, files }: { slug: string; files: SignFile[] }) {
  const [tab, setTab] = React.useState("cli");
  const [pm, setPm] = React.useState<PackageManager>("pnpm");
  const [fileIndex, setFileIndex] = React.useState(0);
  const command = installCommand(pm, slug);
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
          {tab === "code" && files.length > 1 && <Pills label="Fichier" options={files.map((f) => f.name)} value={file.name} onChange={(name) => setFileIndex(files.findIndex((f) => f.name === name))} />}
        </div>
        <TabsContent value="cli" className="rounded-none">
          <div className={cn(block, "mx-2 mb-2 flex min-h-16 items-center py-[18px] pr-28 pl-5")}>
            <p data-testid="sign-install" tabIndex={0} className="min-w-0 overflow-x-auto rounded-sm whitespace-nowrap outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring">
              <span className="hl-t select-none">$ </span>
              {command}
            </p>
            <CopyButton text={command} label="Copier la commande" className="absolute top-3 right-3" />
          </div>
          <p className="px-4 pt-1 pb-3 text-xs text-muted-foreground">
            Première fois ?{" "}
            <Link href={SETUP_HREF} className="underline underline-offset-4">
              Déclare le registre @dahomey
            </Link>{" "}
            dans components.json.
          </p>
        </TabsContent>
        <TabsContent value="code" className="rounded-none">
          <p className="px-4 pb-2 font-mono text-xs text-muted-foreground">{file.target}</p>
          <div className={cn(block, "mx-2 mb-2 py-[18px]")}>
            <div tabIndex={0} role="region" aria-label={`Code : ${file.target}`} className="max-h-[460px] overflow-auto rounded-sm pr-24 pl-5 outline-none focus-visible:outline-2 focus-visible:outline-ring">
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

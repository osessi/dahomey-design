"use client";

import { Link } from "@/i18n/navigation";
import { useMemo, useState } from "react";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { DU, type Du, signFromDu } from "@/lib/fa";
import { columnText, SIGN_TOTAL, signsWith, SOURCES } from "@/lib/fa-signs/catalogue";
import { faHref } from "@/lib/item-pages/hrefs";
import { cn } from "@/lib/utils";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import { DrawCell } from "./fa-draw";
import "./fa-signs.css";

const PER_PRINCIPAL = signsWith(DU[0]).length;

/** The 256 signs of Fa: a filter by principal sign, a grid that draws itself in, a panel per sign. */
export function FaCatalogue() {
  const [filter, setFilter] = useState<Du | null>(null);
  const shown = useMemo(() => signsWith(filter), [filter]);
  const principals = shown.filter((s) => s.principal);
  const derived = shown.filter((s) => !s.principal);

  const filters = (
    <ul className="grid gap-px" aria-label="Signes principaux">
      {[null, ...DU].map((d) => (
        <li key={d?.fon ?? "all"} className="shrink-0">
          <button
            type="button"
            aria-pressed={filter === d}
            data-testid={`fa-filter-${d ? d.fon : "all"}`}
            onClick={() => setFilter(d)}
            className={cn(
              "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
              "aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground",
            )}
          >
            {d ? <FaSign sign={signFromDu(d, d)} size={17} className="text-primary" /> : <span aria-hidden className="w-[17px]" />}
            <span className="min-w-0 flex-1 truncate">
              {d ? d.fon : "Tous les signes"}
              {d && <span className="ml-1.5 text-[11px] text-(--faint)">{d.yoruba}</span>}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">{d ? PER_PRINCIPAL : SIGN_TOTAL}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <CatalogLayout
      className="fa-page"
      panel={
        <CollectionPanel
          title="Signes principaux"
          summary={filter ? filter.fon : "Tous les signes"}
          footer={
            <Link href="/docs/components/fa-sign" className="rounded-md px-2.5 py-2 text-[13px] text-muted-foreground hover:bg-surface-1 hover:text-foreground">
              Le composant Signe du Fa
            </Link>
          }
        >
          {filters}
        </CollectionPanel>
      }
    >
      <header className="mb-8 grid gap-6 2xl:grid-cols-[minmax(0,1fr)_auto] 2xl:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.05em] text-(--faint) uppercase">Patrimoine du Bénin</p>
          <h1 className="mt-1 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Signes du Fa</h1>
          <p className="mt-2 max-w-[640px] text-muted-foreground">
            Le Fa est l&apos;art divinatoire des Fon du Bénin, la forme fon de l&apos;Ifá yoruba. Ses signes, les dù, se tracent en deux
            colonnes de quatre marques, simples (I) ou doubles (II). Seize signes principaux ont leurs deux colonnes égales ; leurs
            combinaisons deux à deux en donnent 240 autres. {SIGN_TOTAL} signes en tout, tous dessinés ici.
          </p>
        </div>
        <ReadingKey />
      </header>

      <p className="sr-only" aria-live="polite">
        {shown.length} signes affichés
      </p>

      <section aria-labelledby="fa-principal" className="mb-10">
        <SectionTitle id="fa-principal" count={principals.length}>
          {filter ? `Signe principal : ${filter.fon}-Medji` : "Les seize signes principaux"}
        </SectionTitle>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5" data-testid="fa-grid-principal">
          {principals.map((s) => (
            <DrawCell key={s.index} className="fa-cell" data-testid="fa-card" data-name={s.name}>
              <Link
                href={faHref(s.name)}
                className="dahomey-silver group grid w-full justify-items-center gap-3 rounded-xl bg-surface-1 px-3 pt-6 pb-3 text-center outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <FaSign sign={s.marks} size={72} className="text-primary" />
                <span className="grid w-full gap-0.5">
                  <span className="flex items-baseline justify-between gap-2 text-[13px]">
                    <span className="truncate font-medium">{s.name}</span>
                    <span className="font-mono text-[11px] text-(--faint)">
                      <span className="sr-only">rang </span>
                      {s.right.rank}
                    </span>
                  </span>
                  <span className="text-left text-[11px] text-muted-foreground">{s.right.yoruba}</span>
                </span>
              </Link>
            </DrawCell>
          ))}
        </ul>
      </section>

      <section aria-labelledby="fa-derived">
        <SectionTitle id="fa-derived" count={derived.length}>
          {filter ? `Signes dérivés avec ${filter.fon}` : "Les 240 signes dérivés"}
        </SectionTitle>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2" data-testid="fa-grid-derived">
          {derived.map((s) => (
            <DrawCell key={s.index} className="fa-cell" data-testid="fa-card" data-name={s.name}>
              <Link
                href={faHref(s.name)}
                className="group grid w-full justify-items-center gap-2.5 rounded-xl bg-surface-1 px-2 pt-4 pb-2 outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <FaSign sign={s.marks} size={46} className={cn(filter ? "text-foreground" : "text-muted-foreground", "transition-colors group-hover:text-foreground")} />
                <span className="w-full truncate text-center text-xs">{s.name}</span>
              </Link>
            </DrawCell>
          ))}
        </ul>
      </section>

      <About />

    </CatalogLayout>
  );
}

function SectionTitle({ id, count, children }: { id: string; count: number; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-3 flex items-baseline gap-2.5 text-[15px] font-semibold tracking-[-0.01em]">
      {children}
      <span className="font-mono text-xs font-normal text-(--faint)">{count}</span>
    </h2>
  );
}

/** How a sign is read: one example, Gbe-Yeku, with its columns named. */
function ReadingKey() {
  const [gbe, yeku] = DU;
  return (
    <figure className="flex items-center gap-4 rounded-xl bg-surface-1 p-4 text-xs text-muted-foreground">
      <div className="grid justify-items-center gap-1.5">
        <FaSign sign={signFromDu(gbe, yeku)} size={84} label="Gbe-Yeku" className="text-primary" />
        <span className="flex w-full justify-between gap-2 font-mono text-[10px] text-(--faint)">
          <span>gauche</span>
          <span>droite</span>
        </span>
      </div>
      <figcaption className="grid max-w-[220px] gap-1">
        <b className="text-[13px] font-medium text-foreground">Lecture de droite à gauche</b>
        <span>
          La colonne de droite se lit en premier et donne le premier nom : à droite {gbe.fon} ({columnText(gbe)}), à gauche {yeku.fon}, d&apos;où{" "}
          {gbe.fon}-{yeku.fon}.
        </span>
      </figcaption>
    </figure>
  );
}

function About() {
  return (
    <section aria-labelledby="fa-about" className="mt-14 grid max-w-[760px] gap-4 text-[13px] text-muted-foreground">
      <h2 id="fa-about" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
        Noms et sources
      </h2>
      <p>
        Un signe dont les deux colonnes sont égales est un signe-mère (dù nɔ) ou Fa Medji, « Fa double ». Les 240 autres, les dù-vi, joignent deux
        demi-signes différents. Les noms composés suivent la lecture de droite à gauche : colonne de droite, puis colonne de gauche. L&apos;usage
        connaît d&apos;autres appellations pour certains signes, l&apos;orthographe fon varie selon les auteurs (Wɛnlɛn ou Winlin, Cɛ ou Tché), et
        certains noms ne se prononcent pas hors du cadre rituel ; chaque signe est donc aussi montré par ses deux composantes et son tracé.
      </p>
      <p>
        Les récits, les sentences et les prescriptions attachés à chaque signe appartiennent aux bokɔnɔ, les devins du Fa, et ne sont pas reproduits
        ici. Les descriptions des seize signes principaux s&apos;en tiennent à leur rang, leur tracé et leur équivalent yoruba.
      </p>
      <ol className="grid gap-2.5" aria-label="Sources">
        {SOURCES.map((s) => (
          <li key={s.label} className="rounded-lg bg-surface-1 px-3.5 py-2.5">
            {s.href ? (
              <a href={s.href} className="font-medium text-foreground underline decoration-(--faint) underline-offset-2 hover:decoration-foreground">
                {s.label}
              </a>
            ) : (
              <span className="font-medium text-foreground">{s.label}</span>
            )}
            <span className="block text-xs">{s.detail}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs">Créé par Sêssi Olivier KAKPO.</p>
    </section>
  );
}

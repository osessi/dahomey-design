"use client";

import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/site/copy-button";
import { MOTION_ANIMATIONS, MOTION_FAMILIES, MOTION_FAMILY_LABELS, type MotionFamily, type MotionItem } from "@/lib/motion/meta";
import { installCommand } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { familyCount, MoShell, ROW } from "./mo-panel";
import { MoStage } from "./mo-stage";

/** The animations catalogue: families in the panel, then every animation live, with replay, install and code. */
export function MoCatalogue({ sources }: { sources: Record<string, string> }) {
  const [family, setFamily] = useState<MotionFamily | "all">("all");

  // `?famille=<id>` (the links of an item's page) opens on that family.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("famille");
    const known = MOTION_FAMILIES.find((f) => f === wanted);
    if (known) setFamily(known); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL after hydration
  }, []);

  const pick = (next: MotionFamily | "all") => {
    setFamily(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("famille");
    else url.searchParams.set("famille", next);
    window.history.replaceState(null, "", url);
  };

  const families = family === "all" ? MOTION_FAMILIES : [family];

  return (
    <MoShell
      summary={family === "all" ? "Toutes" : MOTION_FAMILY_LABELS[family]}
      side={
        <ul className="grid gap-px" aria-label="Familles">
          {(["all", ...MOTION_FAMILIES] as const).map((f) => (
            <li key={f} className="shrink-0">
              <button
                type="button"
                aria-pressed={family === f}
                data-testid={`mo-family-${f}`}
                onClick={() => pick(f)}
                className={cn(ROW, "aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground")}
              >
                <span className="min-w-0 flex-1 truncate">{f === "all" ? "Toutes" : MOTION_FAMILY_LABELS[f]}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{f === "all" ? MOTION_ANIMATIONS.length : familyCount(f)}</span>
              </button>
            </li>
          ))}
        </ul>
      }
    >
      <header className="mb-7">
        <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Animations</h1>
        <p className="mt-1.5 max-w-[660px] text-muted-foreground">
          {MOTION_ANIMATIONS.length} animations et transitions, toutes construites sur Motion et sur les mêmes jetons de durée et de courbe.
          Chacune respecte le mouvement réduit. Rejoue-les, copie leur code ou installe-les avec la ligne de commande.
        </p>
      </header>

      <div className="grid gap-10">
        {families.map((f) => {
          const items = MOTION_ANIMATIONS.filter((i) => i.family === f);
          return (
            <section key={f} aria-labelledby={`mo-${f}`} data-testid={`mo-section-${f}`}>
              <h2 id={`mo-${f}`} className="mb-3 flex items-baseline gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                {MOTION_FAMILY_LABELS[f]}
                <span className="font-mono text-[11px] font-normal text-muted-foreground">{items.length}</span>
              </h2>
              <ul className="grid gap-2.5 md:grid-cols-2" data-testid="mo-grid">
                {items.map((item) => (
                  <MoCard key={item.slug} item={item} source={sources[item.slug] ?? ""} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </MoShell>
  );
}

function MoCard({ item, source }: { item: MotionItem; source: string }) {
  const command = installCommand("pnpm", item.slug);
  return (
    <li data-testid="mo-card" data-slug={item.slug} className="flex min-w-0 flex-col rounded-xl bg-surface-1 p-1.5">
      <MoStage slug={item.slug} title={item.title} />
      <div className="flex flex-1 flex-col gap-3 px-2 pt-3 pb-1.5">
        <div className="min-w-0">
          <h3 className="text-[14px] font-medium">
            <Link href={`/animations/${item.slug}`} className="outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring">
              {item.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{item.summary}</p>
        </div>
        <div className="mt-auto flex gap-1">
          <CopyButton text={command} label={`Installer ${item.title} : copier la commande`} caption="Installer" />
          <CopyButton text={source} label={`Code de ${item.title} : copier`} caption="Code" />
        </div>
      </div>
    </li>
  );
}

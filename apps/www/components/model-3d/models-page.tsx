"use client";

import { Link, useRouter } from "@/i18n/navigation";
import { useEffect, useMemo, useState } from "react";
import { modelHref } from "@/lib/item-pages/hrefs";
import { Segmented } from "@/components/home/segmented";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { countByFamily, FAMILY_LABELS, filterModels, findModel, MODEL_FAMILIES, MODELS, modelPicture, modelSrc, type ModelFamily } from "@/lib/model-3d/catalog";
import { Model3D } from "@/registry/dahomey/ui/model-3d/model-3d";
import type { Model3DPreset } from "@/registry/dahomey/ui/model-3d/motion";
import { PRESET_OPTIONS } from "./model-item";

const navButton =
  "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground";

/** The /3d page: families, search, a material look for the whole grid, live models and their panel. */
export function ModelsPage() {
  const [family, setFamily] = useState<ModelFamily | null>(null);
  const [query, setQuery] = useState("");
  const [preset, setPreset] = useState<Model3DPreset>("auto");
  const router = useRouter();

  // `?objet=<slug>` (links shared before the model pages) goes to that model's page.
  useEffect(() => {
    const model = findModel(new URLSearchParams(window.location.search).get("objet") ?? "");
    if (model) router.replace(modelHref(model.slug));
  }, [router]);

  const shown = useMemo(() => filterModels(family, query), [family, query]);
  const counts = useMemo(() => countByFamily(filterModels(null, query)), [query]);
  const total = MODEL_FAMILIES.reduce((n, f) => n + counts[f], 0);

  return (
    <CatalogLayout
      panel={
        <CollectionPanel
          title="Familles"
          summary={family ? FAMILY_LABELS[family] : "Toutes"}
          footer={
            <Link href="#utiliser" className={navButton}>
              Utiliser un objet
            </Link>
          }
        >
          <ul className="grid gap-px" aria-label="Familles">
            {[null, ...MODEL_FAMILIES].map((f) => (
              <li key={f ?? "all"}>
                <button type="button" aria-pressed={family === f} data-testid={`m3d-family-${f ?? "all"}`} onClick={() => setFamily(f)} className={navButton}>
                  <span className="min-w-0 flex-1 truncate">{f ? FAMILY_LABELS[f] : "Toutes"}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{f ? counts[f] : total}</span>
                </button>
              </li>
            ))}
          </ul>
        </CollectionPanel>
      }
    >
      <header className="mb-6 grid gap-4">
        <div>
          <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Objets 3D</h1>
          <p className="mt-1.5 max-w-[660px] text-muted-foreground">
            <span className="font-mono text-foreground" data-testid="m3d-count">
              {MODELS.length}
            </span>{" "}
            objets modélisés dans Blender et dessinés en direct par WebGL, aux couleurs de ton thème. Ils se balancent, s&apos;inclinent vers
            le pointeur, tournent quand tu les fais glisser, et chacun a son geste au survol : un couvercle s&apos;ouvre, un tambour bat.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg bg-surface-1 px-3 sm:max-w-[320px]">
            <span className="sr-only">Rechercher un objet</span>
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-(--faint)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher : cadeau, djembé, micro…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--faint)"
              data-testid="m3d-search"
            />
          </label>
          <Segmented label="Matière" options={PRESET_OPTIONS} value={preset} onChange={setPreset} />
        </div>
      </header>

      <p className="sr-only" aria-live="polite">
        {shown.length} objets affichés
      </p>
      {shown.length === 0 ? (
        <p className="rounded-xl bg-surface-1 p-10 text-center text-muted-foreground">Aucun objet ne correspond à cette recherche.</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]" data-testid="m3d-grid">
          {shown.map((m) => (
            <li key={m.slug} data-testid="m3d-card" data-slug={m.slug} data-family={m.family}>
              <Link
                href={modelHref(m.slug)}
                className="group grid w-full grid-cols-[minmax(0,1fr)] rounded-xl bg-surface-1 p-1.5 text-left outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Model3D
                  src={modelSrc(m.slug)}
                  fallbackSrc={modelPicture(m.slug)}
                  preset={preset}
                  size="100%"
                  className="aspect-square"
                  // A grid of many models: lighter pixels, no shadow map.
                  maxPixelRatio={1.5}
                  shadows={false}
                />
                <span className="flex min-w-0 items-center justify-between gap-2 px-2 pt-1 pb-1.5 text-[13px]">
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {m.title}
                    <span className="sr-only"> : ouvrir</span>
                  </span>
                  <span aria-hidden className="max-w-[45%] truncate text-[11px] text-(--faint) max-sm:hidden">
                    {m.hover}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section id="utiliser" aria-labelledby="utiliser-titre" className="mt-12 grid max-w-[720px] scroll-mt-20 gap-2 text-sm text-muted-foreground">
        <h2 id="utiliser-titre" className="text-lg font-semibold tracking-[-0.02em] text-foreground">
          Utiliser un objet
        </h2>
        <p>
          Chaque objet s&apos;installe comme un composant : <code className="font-mono text-foreground">3d-&lt;nom&gt;</code> apporte le
          composant de l&apos;objet et le moteur <code className="font-mono text-foreground">model-3d</code> (three.js). Le modèle .glb est
          servi par le registre, compressé (meshopt) ; three.js ne se charge qu&apos;à l&apos;approche de l&apos;objet, et tous les objets
          d&apos;une page partagent un seul rendu WebGL.
        </p>
        <p>
          Les parties aux couleurs du thème suivent <code className="font-mono text-foreground">--primary</code>,{" "}
          <code className="font-mono text-foreground">--brand-2</code> et <code className="font-mono text-foreground">--brand-3</code>. Sans
          WebGL, l&apos;image de l&apos;objet s&apos;affiche ; avec « réduire les animations », il reste immobile.
        </p>
      </section>

    </CatalogLayout>
  );
}

"use client";

import { Link } from "@/i18n/navigation";
import { mascotHref } from "@/lib/item-pages/hrefs";
import { useState } from "react";
import { CopyButton } from "@/components/site/copy-button";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { save } from "@/lib/bots/export";
import {
  ENGINE_ITEM,
  MASCOTS,
  MATERIAL_LABELS,
  MATERIAL_NOTES,
  MOOD_LABELS,
  PNG_SIZES,
  THIRD_PARTY_MASCOTS,
  itemName,
  pngName,
  usageSnippet,
} from "@/lib/mascots/catalog";
import { installCommand } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Mascot, mascotColor, renderMascotPng } from "@/registry/dahomey/ui/mascot/mascot";
import { MASCOT_MATERIALS, MASCOT_MOODS, type MascotCharacter, type MascotMaterial, type MascotMood } from "@/registry/dahomey/ui/mascot/types";

const FIRST = MASCOTS[0]!;
/** Gallery cards stay under the stage's small size: fewer pixels and frames. */
const CARD_PX = 136;

const COLOURS = [
  { value: "var(--primary)", label: "Thème" },
  { value: "var(--brand-2)", label: "Accent 2" },
  { value: "var(--brand-3)", label: "Accent 3" },
] as const;

const navLink =
  "flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-muted-foreground outline-none transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-2 aria-pressed:text-foreground motion-reduce:transition-none";
const chip =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-surface-2 px-2.5 text-xs text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:font-medium aria-pressed:text-foreground motion-reduce:transition-none";

export type MascotDraft = { slug: string; material: MascotMaterial; mood: MascotMood; color: string | null };
type Draft = MascotDraft;

/** The /mascottes page: an atelier for one mascot, then the whole collection. */
export function MascotsPage() {
  const [draft, setDraft] = useState<Draft>({ slug: FIRST.slug, material: FIRST.material, mood: "waving", color: null });
  const [byCharacter, setByCharacter] = useState<string | null>(null);
  const [byMaterial, setByMaterial] = useState<MascotMaterial | null>(null);
  const [galleryMood, setGalleryMood] = useState<MascotMood>("idle");
  const character = MASCOTS.find((m) => m.slug === draft.slug) ?? FIRST;

  const cards = MASCOTS.filter((m) => !byCharacter || m.slug === byCharacter).flatMap((m) =>
    byCharacter && !byMaterial ? MASCOT_MATERIALS.map((material) => ({ m, material })) : [{ m, material: byMaterial ?? m.material }],
  );

  const filterSummary = [byCharacter ? MASCOTS.find((m) => m.slug === byCharacter)?.name : null, byMaterial ? MATERIAL_LABELS[byMaterial] : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <CatalogLayout
      panel={
        <CollectionPanel title="Mascottes" summary={filterSummary || "Toute la collection"} footer={<Link href="/bots" className={navLink}>Bots 3D</Link>}>
          <nav aria-label="Sections de la page" className="grid gap-px">
            <a href="#atelier" className={navLink}>
              <span className="flex-1">Atelier</span>
            </a>
            <a href="#galerie" className={navLink}>
              <span className="flex-1">Galerie</span>
              <span className="font-mono text-[11px] text-(--faint)">{MASCOTS.length}</span>
            </a>
          </nav>
          <p className="px-2.5 pt-4 pb-1 text-[11px] font-semibold tracking-[0.05em] text-(--faint) uppercase">Par personnage</p>
          <ul aria-label="Par personnage" className="grid gap-px" data-testid="mascot-filter-character">
            <li>
              <button type="button" aria-pressed={byCharacter === null} onClick={() => setByCharacter(null)} className={navLink}>
                <span className="flex-1">Tous</span>
                <span className="font-mono text-[11px] text-(--faint)">{MASCOTS.length}</span>
              </button>
            </li>
            {MASCOTS.map((m) => (
              <li key={m.slug}>
                <button type="button" aria-pressed={byCharacter === m.slug} onClick={() => setByCharacter(m.slug)} className={navLink}>
                  <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: m.color }} />
                  <span className="flex-1 truncate">{m.name}</span>
                  <span className="text-[11px] text-(--faint)">{m.species}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="px-2.5 pt-4 pb-1 text-[11px] font-semibold tracking-[0.05em] text-(--faint) uppercase">Par matière</p>
          <ul aria-label="Par matière" className="grid gap-px" data-testid="mascot-filter-material">
            <li>
              <button type="button" aria-pressed={byMaterial === null} onClick={() => setByMaterial(null)} className={navLink}>
                <span className="flex-1">Toutes</span>
                <span className="font-mono text-[11px] text-(--faint)">{MASCOT_MATERIALS.length}</span>
              </button>
            </li>
            {MASCOT_MATERIALS.map((m) => (
              <li key={m}>
                <button type="button" aria-pressed={byMaterial === m} onClick={() => setByMaterial(m)} className={navLink}>
                  <span className="flex-1">{MATERIAL_LABELS[m]}</span>
                </button>
              </li>
            ))}
          </ul>
        </CollectionPanel>
      }
    >
      <header className="mb-6">
        <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Mascottes</h1>
        <p className="mt-1.5 max-w-[680px] text-muted-foreground">
          Des personnages vivants, dessinés en temps réel par WebGL :{" "}
          <span className="font-mono text-foreground" data-testid="mascot-count">
            {MASCOTS.length}
          </span>{" "}
          mascottes, {MASCOT_MATERIALS.length} matières et {MASCOT_MOODS.length} humeurs, aux couleurs de ton thème. Elles suivent le pointeur des
          yeux, ronronnent quand on les caresse, sursautent au clic et s&apos;étirent quand on les tire. Kpo, le léopard, est l&apos;emblème du
          Dahomey.
        </p>
      </header>

      <section id="atelier" aria-labelledby="atelier-titre" className="scroll-mt-20">
        <h2 id="atelier-titre" className="mb-3 text-lg font-semibold tracking-[-0.02em]">
          Atelier
        </h2>
        <Atelier character={character} draft={draft} onChange={setDraft} />
      </section>

      <section id="galerie" aria-labelledby="galerie-titre" className="mt-12 scroll-mt-20">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="galerie-titre" className="text-lg font-semibold tracking-[-0.02em]">
            Galerie <span className="font-mono text-sm font-normal text-(--faint)">{cards.length}</span>
          </h2>
          <div role="group" aria-label="Humeur de la galerie" className="flex flex-wrap gap-1" data-testid="mascot-gallery-mood">
            {MASCOT_MOODS.map((mood) => (
              <button key={mood} type="button" aria-pressed={mood === galleryMood} onClick={() => setGalleryMood(mood)} className={chip}>
                {MOOD_LABELS[mood]}
              </button>
            ))}
          </div>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5" data-testid="mascot-grid">
          {cards.map(({ m, material }) => {
            const current = draft.slug === m.slug && draft.material === material;
            return (
              <li key={`${m.slug}-${material}`} data-testid="mascot-card" data-mascot={m.slug} data-material={material}>
                <Link
                  href={material === m.material ? mascotHref(m.slug) : `${mascotHref(m.slug)}?matiere=${material}`}
                  className={cn(
                    "grid w-full justify-items-center gap-2 rounded-xl bg-surface-1 p-3 pb-4 text-center outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                    current && "bg-surface-2",
                  )}
                >
                  <Mascot character={m} material={material} mood={galleryMood} size={CARD_PX} interactive={false} />
                  <span className="grid gap-0.5">
                    <span className="text-[13px] font-medium">{m.name}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {m.species}
                      {THIRD_PARTY_MASCOTS[m.slug] ? ` · ${THIRD_PARTY_MASCOTS[m.slug]}` : ""}
                    </span>
                    <span className="font-mono text-[10px] text-(--faint)">{MATERIAL_LABELS[material]}</span>
                  </span>
                  <span className="sr-only">, ouvrir sa page</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </CatalogLayout>
  );
}

/** One mascot live, its material, mood and colour, its PNG and its code. `fixed`: the character is the page's own. */
export function Atelier({ character, draft, onChange, fixed = false }: { character: MascotCharacter; draft: Draft; onChange: (d: Draft) => void; fixed?: boolean }) {
  const [status, setStatus] = useState("");
  const announce = (text: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(text), 50);
  };
  const set = (patch: Partial<Draft>) => onChange({ ...draft, ...patch });
  const usage = usageSnippet(character, draft);
  const installEngine = installCommand("pnpm", ENGINE_ITEM);
  const installCharacter = installCommand("pnpm", itemName(character.slug));

  const png = async (size: number) => {
    const el = document.documentElement;
    const blob = await renderMascotPng(
      {
        character,
        material: draft.material,
        mood: draft.mood,
        colors: () => ({ base: mascotColor(draft.color ?? undefined, el) || character.color, second: character.second }),
      },
      size,
    ).catch(() => null);
    if (!blob) return announce("Échec du PNG : WebGL2 n'est pas disponible");
    save(blob, pngName(character, draft.material, draft.mood, size));
    announce(`PNG ${size} px téléchargé`);
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 rounded-xl bg-surface-1 p-4 lg:sticky lg:top-20 lg:self-start">
        <div className="grid place-items-center rounded-lg bg-surface-2 py-2">
          <Mascot
            character={character}
            material={draft.material}
            mood={draft.mood}
            color={draft.color ?? undefined}
            label={`${character.name}, ${MOOD_LABELS[draft.mood].toLowerCase()}`}
            data-testid="mascot-preview"
            style={{ width: "min(420px, 76vw)", height: "min(420px, 76vw)" }}
          />
        </div>
        <p className="text-center text-xs text-muted-foreground">Bouge le pointeur, caresse-le, clique ou tire-le.</p>
        <div className="grid gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Télécharger en PNG transparent</p>
          <div className="grid grid-cols-3 gap-1.5">
            {PNG_SIZES.map((size) => (
              <Button key={size} variant="soft" size="sm" className="text-xs" onClick={() => png(size)} data-testid={`mascot-png-${size}`}>
                {size} px
              </Button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {status}
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 rounded-xl bg-surface-1 p-4">
        {!fixed && (
          <div className="grid gap-1.5">
            <p className="text-xs font-medium text-muted-foreground" id="mascot-characters-title">
              Personnage
            </p>
            <div role="group" aria-labelledby="mascot-characters-title" className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-4 xl:grid-cols-6" data-testid="mascot-characters">
              {MASCOTS.map((m) => (
                <button
                  key={m.slug}
                  type="button"
                  aria-pressed={m.slug === character.slug}
                  onClick={() => onChange({ ...draft, slug: m.slug, material: m.material })}
                  className="grid cursor-pointer justify-items-center gap-0.5 rounded-md bg-surface-2 px-1 pt-1 pb-1.5 text-[11px] leading-tight text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:font-medium aria-pressed:text-foreground motion-reduce:transition-none"
                >
                  <Mascot character={m} size={48} interactive={false} followCursor={false} />
                  {m.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-1.5">
          <p className="text-xs font-medium text-muted-foreground" id="mascot-material-title">
            Matière
          </p>
          <div role="group" aria-labelledby="mascot-material-title" className="grid grid-cols-2 gap-1.5" data-testid="mascot-materials">
            {MASCOT_MATERIALS.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={m === draft.material}
                onClick={() => set({ material: m })}
                className="grid cursor-pointer gap-0.5 rounded-md bg-surface-2 px-2.5 py-2 text-left outline-none transition-colors duration-200 hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 motion-reduce:transition-none"
              >
                <span className="text-xs font-medium">{MATERIAL_LABELS[m]}</span>
                <span className="text-[11px] leading-snug text-muted-foreground">{MATERIAL_NOTES[m]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-1.5">
          <p className="text-xs font-medium text-muted-foreground" id="mascot-mood-title">
            Humeur
          </p>
          <div role="group" aria-labelledby="mascot-mood-title" className="flex flex-wrap gap-1" data-testid="mascot-moods">
            {MASCOT_MOODS.map((mood) => (
              <button key={mood} type="button" aria-pressed={mood === draft.mood} onClick={() => set({ mood })} className={chip}>
                {MOOD_LABELS[mood]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-1.5">
          <p className="text-xs font-medium text-muted-foreground" id="mascot-colour-title">
            Couleur
          </p>
          <div role="group" aria-labelledby="mascot-colour-title" className="flex flex-wrap gap-1" data-testid="mascot-colours">
            <button type="button" aria-pressed={draft.color === null} onClick={() => set({ color: null })} className={chip}>
              <span aria-hidden className="size-3 rounded-full" style={{ background: character.color }} />
              La sienne
            </button>
            {COLOURS.map((c) => (
              <button key={c.value} type="button" aria-pressed={draft.color === c.value} onClick={() => set({ color: c.value })} className={chip}>
                <span aria-hidden className="size-3 rounded-full" style={{ background: c.value }} />
                {c.label}
              </button>
            ))}
            <label
              className={cn(
                chip,
                "relative focus-within:ring-2 focus-within:ring-ring",
                draft.color?.startsWith("#") && "bg-surface-3 font-medium text-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn("size-3 rounded-full", !draft.color?.startsWith("#") && "ring-[1.5px] ring-current ring-inset")}
                style={draft.color?.startsWith("#") ? { background: draft.color } : undefined}
              />
              Personnalisée
              <input
                type="color"
                value={draft.color?.startsWith("#") ? draft.color : character.color}
                onChange={(e) => set({ color: e.target.value })}
                aria-label="Couleur personnalisée"
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5 pt-1">
          <p className="text-xs font-medium text-muted-foreground">Installer le moteur, puis le personnage</p>
          <Command text={installEngine} label="Copier la commande du moteur" testId="mascot-install-engine" />
          <Command text={installCharacter} label={`Copier la commande de ${character.name}`} testId="mascot-install" />
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">Code React</p>
            <CopyButton text={usage} label="Copier le code React" caption="Copier" />
          </div>
          <pre
            tabIndex={0}
            aria-label="Code React de la mascotte"
            className="overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-testid="mascot-usage"
          >
            {usage}
          </pre>
        </div>
      </div>
    </div>
  );
}

function Command({ text, label, testId }: { text: string; label: string; testId: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
      <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid={testId}>
        {text}
      </code>
      <CopyButton text={text} label={label} />
    </div>
  );
}

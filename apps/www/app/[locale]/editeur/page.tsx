import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { EditeurShell } from "@/components/editor/editeur-shell";
import { EditorDemo } from "@/components/editor/editor-demos";
import { EDITOR_ITEMS, EDITOR_SECTIONS, editorHref } from "@/lib/editor/items";

export const metadata: Metadata = {
  title: "Éditeur et diapositives",
  description:
    "Éditeur riche Tiptap (commandes /, bulle, tableaux, mentions), éditeur de modèles (variables, conditions, boucles, sauts de page), mises en page de diapositives en schémas zod, éditeur de diapositives et mode présentation plein écran.",
};

/** The section demos, in the order the page shows them. */
const SHOWCASE: Record<string, { slugs: string[]; grid?: boolean; hint: string }> = {
  texte: { slugs: ["rich-editor", "template-editor"], hint: "Tape / en début de ligne pour les blocs, @ pour mentionner, sélectionne un mot pour la bulle. Dans le modèle, {{ ouvre les champs ; l'aperçu remplit le document." },
  slides: { slugs: ["slide-editor"], hint: "Clique un texte de la diapositive pour ouvrir son champ, glisse une miniature pour réordonner, puis « Présenter » : flèches pour avancer, Échap pour sortir." },
};

export default function EditeurPage() {
  return (
    <EditeurShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Applications</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Éditeur et diapositives</h1>
        <p className="mt-2 text-muted-foreground">
          {EDITOR_ITEMS.length} composants pour écrire et présenter : un éditeur riche, un éditeur de modèles de documents remplis par des données, neuf mises en page de diapositives
          décrites par des schémas, l&apos;éditeur qui les assemble et le mode présentation.
        </p>
      </header>

      {EDITOR_SECTIONS.map((s) => {
        const items = EDITOR_ITEMS.filter((i) => i.section === s.id);
        const show = SHOWCASE[s.id];
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-12 scroll-mt-24 first-of-type:mt-8">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">{show.hint}</p>
            <div className={show.grid ? "mt-3 grid gap-3 xl:grid-cols-2" : "mt-3 grid gap-3"}>
              {show.slugs.map((slug) => (
                <div key={slug} className="min-w-0 rounded-2xl bg-[var(--panel)] p-3 sm:p-4" data-testid={`editor-demo-${slug}`}>
                  <EditorDemo slug={slug} size={show.grid ? "card" : "full"} />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={editorHref(i.slug)}
                    className="group grid h-full gap-1 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                      {i.title}
                      <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                        →
                      </span>
                    </span>
                    <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{i.lead}</span>
                    <code className="mt-1 font-mono text-[11px] text-muted-foreground">@dahomey/{i.slug}</code>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </EditeurShell>
  );
}

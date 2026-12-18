/*
 * Slide layouts driven by zod schemas: each layout has an id, a name, a description, a schema whose
 * fields carry a description (`.meta`) and default values, and a component that draws it on a
 * 1280 × 720 canvas. The schemas validate edits and export to JSON Schema for generation.
 *
 * The idea of layouts as « id + schema with .meta + defaults + component » follows Presenton's
 * presentation templates (github.com/presenton/presenton, servers/nextjs/presentation-templates,
 * Apache-2.0, © Presenton). Modified: the layouts, their schemas and their drawing are new; text is
 * the only content (no remote images or icons), colours and type come from the Dahomey theme.
 */
"use client";

import * as React from "react";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { useSize } from "@/components/dahomey/editor/editor-ui";

export const SLIDE_WIDTH = 1280;
export const SLIDE_HEIGHT = 720;

/* -------------------------------------------------------------- schemas */

const text = (max: number, value: string, description: string) => z.string().max(max).default(value).meta({ description });

const coverSchema = z.object({
  eyebrow: text(48, "Dahomey Design", "A short kicker above the title: the team, the event or the product."),
  title: text(80, "Des diapositives qui tiennent dans un schéma", "The title of the deck, one strong line."),
  subtitle: text(160, "Chaque mise en page décrit ses champs : l'éditeur, la validation et la génération lisent la même source.", "One or two sentences that say what the deck is about."),
  author: text(60, "Sêssi Olivier KAKPO", "Who presents."),
  date: text(40, "Décembre 2026", "When, as it should read on the slide."),
});

const sectionSchema = z.object({
  number: text(4, "01", "The section number, two digits."),
  title: text(60, "Les mises en page", "The section title."),
  text: text(180, "Neuf gabarits sobres, chacun avec ses limites de longueur pour que le texte tienne toujours.", "One sentence that introduces the section."),
});

const pointSchema = z.object({
  title: text(40, "", "The point in a few words."),
  text: text(130, "", "One sentence that explains the point."),
});

const bulletsSchema = z.object({
  title: text(70, "Ce que fait un schéma", "The slide title."),
  intro: text(200, "Un seul objet zod par mise en page, et tout le reste en découle.", "An optional sentence under the title."),
  points: z
    .array(pointSchema)
    .min(2)
    .max(6)
    .default([
      { title: "Il valide", text: "Les longueurs sont bornées : un titre trop long est signalé avant de déborder." },
      { title: "Il remplit", text: "Les valeurs par défaut donnent une diapositive complète dès l'ajout." },
      { title: "Il décrit", text: "Chaque champ porte une description, exportée en JSON Schema pour un modèle de langage." },
    ])
    .meta({ description: "Two to six points, each a short title and one sentence." }),
});

const metricSchema = z.object({
  value: text(12, "", "The figure, as it should read (12, 1,3 M, 98 %)."),
  label: text(40, "", "What the figure counts."),
  detail: text(90, "", "Where it comes from or what it compares to."),
});

const metricsSchema = z.object({
  title: text(70, "La famille en chiffres", "The slide title."),
  intro: text(160, "Comptés dans le registre, pas estimés.", "An optional sentence under the title."),
  metrics: z
    .array(metricSchema)
    .min(2)
    .max(4)
    .default([
      { value: "9", label: "mises en page", detail: "de la couverture à la conclusion" },
      { value: "16:9", label: "format", detail: "un canevas de 1280 × 720 mis à l'échelle" },
      { value: "0", label: "image distante", detail: "le texte seul, aux couleurs du thème" },
    ])
    .meta({ description: "Two to four key figures." }),
});

const quoteSchema = z.object({
  quote: text(240, "Il semble que la perfection soit atteinte non quand il n'y a plus rien à ajouter, mais quand il n'y a plus rien à retrancher.", "The quotation, without quotation marks."),
  author: text(60, "Antoine de Saint-Exupéry", "Who said it."),
  role: text(80, "Terre des hommes, 1939", "Their role, or the source."),
});

const sideSchema = z.object({
  heading: text(40, "", "The heading of this side."),
  points: z.array(z.string().max(90)).min(1).max(5).default([]).meta({ description: "One to five short points." }),
});

const comparisonSchema = z.object({
  title: text(70, "Formulaire ou édition sur place", "The slide title."),
  left: sideSchema
    .default({ heading: "Le formulaire", points: ["Chaque champ a son étiquette et sa limite", "Les erreurs sont dites, champ par champ", "Rien ne peut casser la mise en page"] })
    .meta({ description: "The left column." }),
  right: sideSchema
    .default({ heading: "Le canevas", points: ["Un clic sur un texte ouvre son champ", "L'aperçu suit chaque frappe", "La miniature se met à jour dans la liste"] })
    .meta({ description: "The right column." }),
});

const stepSchema = z.object({
  date: text(20, "", "When: a date, a quarter or a step number."),
  title: text(40, "", "What happens."),
  text: text(110, "", "One sentence of detail."),
});

const timelineSchema = z.object({
  title: text(70, "D'un plan à la salle", "The slide title."),
  steps: z
    .array(stepSchema)
    .min(3)
    .max(5)
    .default([
      { date: "Étape 1", title: "Le plan", text: "Une diapositive par idée, dans l'ordre du récit." },
      { date: "Étape 2", title: "Les gabarits", text: "Chaque idée prend la mise en page qui la sert." },
      { date: "Étape 3", title: "Le texte", text: "Les limites gardent chaque phrase lisible de loin." },
      { date: "Étape 4", title: "La salle", text: "Plein écran, flèches du clavier, Échap pour sortir." },
    ])
    .meta({ description: "Three to five steps in order." }),
});

const tableSchema = z.object({
  title: text(70, "Les touches du mode présentation", "The slide title."),
  columns: z.array(z.string().max(30)).min(2).max(5).default(["Touche", "Action"]).meta({ description: "The column headings." }),
  rows: z
    .array(z.array(z.string().max(60)).max(5))
    .min(1)
    .max(6)
    .default([
      ["→  ↓  Espace", "Diapositive suivante"],
      ["←  ↑", "Diapositive précédente"],
      ["Début  Fin", "Première, dernière"],
      ["F", "Plein écran"],
      ["Échap", "Quitter"],
    ])
    .meta({ description: "The rows, one string per column." }),
});

const closingSchema = z.object({
  title: text(60, "Merci", "The closing line."),
  text: text(180, "Les questions sont les bienvenues, maintenant ou plus tard.", "One sentence that closes the talk."),
  contact: text(80, "dahomey.dev", "How to reach you: an address, a handle or a site."),
});

/* -------------------------------------------------------------- drawing */

type Ctx = { index?: number; total?: number };

const TITLE = "font-semibold tracking-[-0.035em] text-foreground";
const BODY = "text-muted-foreground";
const field = (path: string) => ({ "data-field": path });

/** The common frame: padding, the slide number and a hairline accent. */
function Page({ children, ctx, className }: { children: React.ReactNode; ctx: Ctx; className?: string }) {
  return (
    <div className={cn("relative flex h-full w-full flex-col bg-surface-1 px-[88px] pt-[80px] pb-[72px] text-foreground", className)}>
      {children}
      {ctx.total ? (
        <div aria-hidden="true" className="absolute right-[88px] bottom-[36px] left-[88px] flex items-center gap-4 font-mono text-[15px] text-muted-foreground tabular-nums">
          <span className="h-[2px] w-10 rounded-full bg-primary" />
          <span className="ml-auto">
            {String((ctx.index ?? 0) + 1).padStart(2, "0")} / {String(ctx.total).padStart(2, "0")}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function Cover({ data, ctx }: { data: z.infer<typeof coverSchema>; ctx: Ctx }) {
  return (
    <Page ctx={{}} className="justify-between">
      <p {...field("eyebrow")} className="font-mono text-[18px] tracking-[0.14em] text-[color-mix(in_oklab,var(--primary),var(--foreground)_30%)] uppercase">
        {data.eyebrow}
      </p>
      <div className="grid max-w-[980px] gap-7">
        <h2 {...field("title")} className={cn(TITLE, "text-[76px] leading-[1.02]")}>
          {data.title}
        </h2>
        <p {...field("subtitle")} className={cn(BODY, "max-w-[860px] text-[28px] leading-[1.4]")}>
          {data.subtitle}
        </p>
      </div>
      <div className="flex items-center gap-5 text-[20px]">
        <span className="h-[3px] w-14 rounded-full bg-primary" />
        <span {...field("author")} className="font-medium">
          {data.author}
        </span>
        <span {...field("date")} className="text-muted-foreground">
          {data.date}
        </span>
        {ctx.total ? <span className="ml-auto font-mono text-[15px] text-muted-foreground tabular-nums">01 / {String(ctx.total).padStart(2, "0")}</span> : null}
      </div>
    </Page>
  );
}

function Section({ data, ctx }: { data: z.infer<typeof sectionSchema>; ctx: Ctx }) {
  return (
    <Page ctx={ctx} className="justify-center bg-surface-2">
      <p {...field("number")} className="font-mono text-[120px] leading-none font-medium tracking-[-0.04em] text-[color-mix(in_oklab,var(--primary),var(--foreground)_20%)] tabular-nums">
        {data.number}
      </p>
      <h2 {...field("title")} className={cn(TITLE, "mt-8 text-[68px] leading-[1.05]")}>
        {data.title}
      </h2>
      <p {...field("text")} className={cn(BODY, "mt-6 max-w-[820px] text-[27px] leading-[1.45]")}>
        {data.text}
      </p>
    </Page>
  );
}

function Heading({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="grid gap-4">
      <h2 {...field("title")} className={cn(TITLE, "text-[52px] leading-[1.08]")}>
        {title}
      </h2>
      {intro ? (
        <p {...field("intro")} className={cn(BODY, "max-w-[900px] text-[24px] leading-[1.45]")}>
          {intro}
        </p>
      ) : null}
    </header>
  );
}

function Bullets({ data, ctx }: { data: z.infer<typeof bulletsSchema>; ctx: Ctx }) {
  const n = data.points.length;
  return (
    <Page ctx={ctx}>
      <Heading title={data.title} intro={data.intro} />
      <ol className={cn("mt-auto mb-6 grid gap-x-12 gap-y-9", n <= 3 ? "grid-cols-3" : n === 4 ? "grid-cols-2" : "grid-cols-3")}>
        {data.points.map((p, i) => (
          <li key={i} className="grid content-start gap-3">
            <span className="font-mono text-[17px] text-[color-mix(in_oklab,var(--primary),var(--foreground)_25%)] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <span className="h-px bg-border" />
            <strong {...field(`points.${i}.title`)} className="text-[27px] leading-tight font-semibold tracking-[-0.02em]">
              {p.title}
            </strong>
            <span {...field(`points.${i}.text`)} className={cn(BODY, "text-[20px] leading-[1.45]")}>
              {p.text}
            </span>
          </li>
        ))}
      </ol>
    </Page>
  );
}

function Metrics({ data, ctx }: { data: z.infer<typeof metricsSchema>; ctx: Ctx }) {
  return (
    <Page ctx={ctx}>
      <Heading title={data.title} intro={data.intro} />
      <dl className="mt-auto mb-6 grid gap-5" style={{ gridTemplateColumns: `repeat(${Math.max(1, data.metrics.length)}, minmax(0, 1fr))` }}>
        {data.metrics.map((m, i) => (
          <div key={i} className="grid content-start gap-3 rounded-[20px] bg-surface-2 p-8">
            <dd {...field(`metrics.${i}.value`)} className="order-1 text-[84px] leading-none font-semibold tracking-[-0.05em] tabular-nums">
              {m.value}
            </dd>
            <dt {...field(`metrics.${i}.label`)} className="order-2 text-[24px] font-medium">
              {m.label}
            </dt>
            <dd {...field(`metrics.${i}.detail`)} className={cn(BODY, "order-3 text-[18px] leading-snug")}>
              {m.detail}
            </dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}

function Quote({ data, ctx }: { data: z.infer<typeof quoteSchema>; ctx: Ctx }) {
  return (
    <Page ctx={ctx} className="justify-center">
      <span aria-hidden="true" className="font-serif text-[160px] leading-[0.6] text-[color-mix(in_oklab,var(--primary),var(--foreground)_15%)]">
        “
      </span>
      <blockquote {...field("quote")} className="mt-4 max-w-[1000px] text-[52px] leading-[1.18] font-medium tracking-[-0.025em] text-balance">
        {data.quote}
      </blockquote>
      <p className="mt-10 flex items-baseline gap-3 text-[22px]">
        <span {...field("author")} className="font-semibold">
          {data.author}
        </span>
        <span {...field("role")} className="text-muted-foreground">
          {data.role}
        </span>
      </p>
    </Page>
  );
}

function Comparison({ data, ctx }: { data: z.infer<typeof comparisonSchema>; ctx: Ctx }) {
  const side = (key: "left" | "right", accent: string) => (
    <section className="grid content-start gap-6 rounded-[20px] bg-surface-2 p-10">
      <h3 {...field(`${key}.heading`)} className="flex items-center gap-4 text-[32px] font-semibold tracking-[-0.02em]">
        <span aria-hidden="true" className="size-3.5 rounded-full" style={{ background: accent }} />
        {data[key].heading}
      </h3>
      <ul className="grid gap-4">
        {data[key].points.map((p, i) => (
          <li key={i} {...field(`${key}.points.${i}`)} className={cn(BODY, "flex gap-4 text-[22px] leading-[1.4]")}>
            <span aria-hidden="true" className="mt-[15px] h-[2px] w-4 shrink-0 rounded-full" style={{ background: accent }} />
            {p}
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <Page ctx={ctx}>
      <Heading title={data.title} />
      <div className="mt-auto mb-6 grid grid-cols-2 gap-6">
        {side("left", "var(--brand-2)")}
        {side("right", "var(--primary)")}
      </div>
    </Page>
  );
}

function Timeline({ data, ctx }: { data: z.infer<typeof timelineSchema>; ctx: Ctx }) {
  return (
    <Page ctx={ctx}>
      <Heading title={data.title} />
      <ol className="relative mt-auto mb-8 grid gap-8" style={{ gridTemplateColumns: `repeat(${Math.max(1, data.steps.length)}, minmax(0, 1fr))` }}>
        <span aria-hidden="true" className="absolute top-[11px] right-0 left-0 h-[2px] bg-border" />
        {data.steps.map((s, i) => (
          <li key={i} className="relative grid content-start gap-3">
            <span aria-hidden="true" className={cn("relative size-6 rounded-full ring-[6px] ring-surface-1", i === data.steps.length - 1 ? "bg-primary" : "bg-surface-3")} />
            <span {...field(`steps.${i}.date`)} className="mt-3 font-mono text-[16px] tracking-[0.06em] text-[color-mix(in_oklab,var(--primary),var(--foreground)_25%)] uppercase">
              {s.date}
            </span>
            <strong {...field(`steps.${i}.title`)} className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">
              {s.title}
            </strong>
            <span {...field(`steps.${i}.text`)} className={cn(BODY, "text-[19px] leading-[1.45]")}>
              {s.text}
            </span>
          </li>
        ))}
      </ol>
    </Page>
  );
}

function TableLayout({ data, ctx }: { data: z.infer<typeof tableSchema>; ctx: Ctx }) {
  const cols = Math.max(1, data.columns.length);
  return (
    <Page ctx={ctx}>
      <Heading title={data.title} />
      <div className="mt-10 overflow-hidden rounded-[18px] bg-surface-2">
        <table className="w-full table-fixed text-left text-[22px]">
          <thead>
            <tr className="bg-surface-3">
              {data.columns.map((c, i) => (
                <th key={i} {...field(`columns.${i}`)} scope="col" className="px-8 py-5 text-[17px] font-semibold tracking-[0.04em] text-muted-foreground uppercase">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, r) => (
              <tr key={r} className="shadow-[inset_0_1px_0_var(--border)] first:shadow-none">
                {Array.from({ length: cols }, (_, c) => (
                  <td key={c} {...field(`rows.${r}.${c}`)} className={cn("px-8 py-[18px]", c === 0 ? "font-mono text-[20px] font-medium" : "text-muted-foreground")}>
                    {row[c] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  );
}

function Closing({ data, ctx }: { data: z.infer<typeof closingSchema>; ctx: Ctx }) {
  return (
    <Page ctx={ctx} className="items-start justify-center">
      <h2 {...field("title")} className={cn(TITLE, "text-[120px] leading-none")}>
        {data.title}
      </h2>
      <p {...field("text")} className={cn(BODY, "mt-8 max-w-[860px] text-[28px] leading-[1.45]")}>
        {data.text}
      </p>
      <p {...field("contact")} className="mt-12 inline-flex items-center gap-4 rounded-full bg-surface-2 py-3 pr-7 pl-4 font-mono text-[22px]">
        <span aria-hidden="true" className="size-3 rounded-full bg-primary" />
        {data.contact}
      </p>
    </Page>
  );
}

/* -------------------------------------------------------------- layouts */

export type SlideLayout<S extends z.ZodObject = z.ZodObject> = {
  id: string;
  name: { fr: string; en: string };
  description: { fr: string; en: string };
  schema: S;
  Component: (props: { data: z.infer<S>; ctx: Ctx }) => React.ReactNode;
};

const layout = <S extends z.ZodObject>(l: SlideLayout<S>) => l as unknown as SlideLayout;

export const SLIDE_LAYOUTS: SlideLayout[] = [
  layout({ id: "cover", name: { fr: "Couverture", en: "Cover" }, description: { fr: "Titre, accroche, orateur et date", en: "Title, kicker, speaker and date" }, schema: coverSchema, Component: Cover }),
  layout({ id: "section", name: { fr: "Section", en: "Section" }, description: { fr: "Un grand numéro pour ouvrir une partie", en: "A large number to open a part" }, schema: sectionSchema, Component: Section }),
  layout({ id: "bullets", name: { fr: "Points clés", en: "Key points" }, description: { fr: "De deux à six points numérotés", en: "Two to six numbered points" }, schema: bulletsSchema, Component: Bullets }),
  layout({ id: "metrics", name: { fr: "Chiffres", en: "Figures" }, description: { fr: "De deux à quatre chiffres clés", en: "Two to four key figures" }, schema: metricsSchema, Component: Metrics }),
  layout({ id: "quote", name: { fr: "Citation", en: "Quote" }, description: { fr: "Une phrase, son auteur et sa source", en: "A sentence, its author and its source" }, schema: quoteSchema, Component: Quote }),
  layout({ id: "comparison", name: { fr: "Comparaison", en: "Comparison" }, description: { fr: "Deux colonnes face à face", en: "Two columns side by side" }, schema: comparisonSchema, Component: Comparison }),
  layout({ id: "timeline", name: { fr: "Frise", en: "Timeline" }, description: { fr: "De trois à cinq étapes dans l'ordre", en: "Three to five steps in order" }, schema: timelineSchema, Component: Timeline }),
  layout({ id: "table", name: { fr: "Tableau", en: "Table" }, description: { fr: "Jusqu'à cinq colonnes et six lignes", en: "Up to five columns and six rows" }, schema: tableSchema, Component: TableLayout }),
  layout({ id: "closing", name: { fr: "Conclusion", en: "Closing" }, description: { fr: "Le mot de la fin et un contact", en: "The last word and a contact" }, schema: closingSchema, Component: Closing }),
];

export const getLayout = (id: string) => SLIDE_LAYOUTS.find((l) => l.id === id);

/** A slide: its layout and its data. */
export type Slide = { id: string; layout: string; data: Record<string, unknown> };

/** The default data of a layout: a complete, valid slide. */
export function layoutDefaults(id: string): Record<string, unknown> {
  const l = getLayout(id);
  return l ? (l.schema.parse({}) as Record<string, unknown>) : {};
}

/** The JSON Schema of a layout, for a form or a language model. */
export function layoutJsonSchema(id: string) {
  const l = getLayout(id);
  return l ? z.toJSONSchema(l.schema, { io: "input" }) : null;
}

/** The problems of a slide's data, by field path (points.1.title). */
export function slideIssues(slide: Slide): Record<string, string> {
  const l = getLayout(slide.layout);
  if (!l) return {};
  const r = l.schema.safeParse(slide.data);
  if (r.success) return {};
  const out: Record<string, string> = {};
  for (const issue of r.error.issues) out[issue.path.join(".")] ??= issue.code === "too_big" ? `max ${String((issue as { maximum?: unknown }).maximum)}` : issue.code === "too_small" ? `min ${String((issue as { minimum?: unknown }).minimum)}` : issue.message;
  return out;
}

/* --------------------------------------------------------------- canvas */

/** Draws a slide's layout at 1280 × 720, filled with its data (defaults where a field is missing). */
export function SlideContent({ slide, index, total }: { slide: Slide; index?: number; total?: number }) {
  const l = getLayout(slide.layout);
  if (!l) return <div className="grid h-full w-full place-items-center bg-surface-1 text-[24px] text-muted-foreground">{slide.layout}</div>;
  const data = { ...layoutDefaults(slide.layout), ...slide.data };
  const C = l.Component;
  return <C data={data as never} ctx={{ index, total }} />;
}

/**
 * A slide scaled to its box: `fit="width"` takes the box's width and sets its own height;
 * `fit="contain"` fits inside a box with a height of its own (the presentation mode).
 */
export function SlideCanvas({
  slide,
  index,
  total,
  fit = "width",
  className,
  label,
  onFieldClick,
}: {
  slide: Slide;
  index?: number;
  total?: number;
  fit?: "width" | "contain";
  className?: string;
  /** Accessible name of the slide; the slide is an image of text otherwise read as it is. */
  label?: string;
  /** Called with the field path (points.1.title) of a clicked text. */
  onFieldClick?: (path: string) => void;
}) {
  const [ref, size] = useSize<HTMLDivElement>();
  const scale = fit === "width" ? size.width / SLIDE_WIDTH : Math.min(size.width / SLIDE_WIDTH, size.height / SLIDE_HEIGHT);
  return (
    <div ref={ref} className={cn("relative w-full", fit === "width" ? "aspect-video" : "h-full", className)}>
      {scale > 0 && (
        <div
          role={label ? "group" : undefined}
          aria-label={label}
          aria-roledescription={label ? "diapositive" : undefined}
          onClick={
            onFieldClick
              ? (e) => {
                  const path = (e.target as HTMLElement).closest<HTMLElement>("[data-field]")?.dataset.field;
                  if (path) onFieldClick(path);
                }
              : undefined
          }
          className={cn("absolute overflow-hidden", fit === "width" ? "inset-0 rounded-[inherit]" : "")}
          style={
            fit === "width"
              ? undefined
              : { width: SLIDE_WIDTH * scale, height: SLIDE_HEIGHT * scale, left: (size.width - SLIDE_WIDTH * scale) / 2, top: (size.height - SLIDE_HEIGHT * scale) / 2 }
          }
        >
          <div className="origin-top-left [&_[data-field]]:cursor-[inherit]" style={{ width: SLIDE_WIDTH, height: SLIDE_HEIGHT, transform: `scale(${scale})` }}>
            <SlideContent slide={slide} index={index} total={total} />
          </div>
        </div>
      )}
    </div>
  );
}

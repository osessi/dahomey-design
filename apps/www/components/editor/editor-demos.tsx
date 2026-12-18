"use client";

import { Play } from "lucide-react";
import * as React from "react";
import { PRIMARY } from "@/registry/dahomey/ui/editor/editor-ui";
import { PresentationMode } from "@/registry/dahomey/ui/editor/presentation-mode";
import { RichEditor } from "@/registry/dahomey/ui/editor/rich-editor";
import { SlideEditor, slideTitle, type Slide } from "@/registry/dahomey/ui/editor/slide-editor";
import { SLIDE_LAYOUTS, SlideCanvas, layoutDefaults } from "@/registry/dahomey/ui/editor/slide-layouts";
import { TemplateEditor } from "@/registry/dahomey/ui/editor/template-editor";
import { MENTIONS, RICH_DOC, TEMPLATE_COLLECTIONS, TEMPLATE_DATA, TEMPLATE_DOC, TEMPLATE_FIELDS, sampleDeck } from "./sample";

export type DemoSize = "full" | "card";

const noop = () => () => {};
/** False on the server and during hydration: the editors only exist in the browser. */
const useMounted = () => React.useSyncExternalStore(noop, () => true, () => false);

/** Room the demo takes while it waits for the browser, so the page does not jump. */
const HEIGHT: Record<string, number> = { "rich-editor": 620, "template-editor": 760, "slide-layouts": 720, "slide-editor": 760, "presentation-mode": 520 };

/** A live demo of one editor item. */
export function EditorDemo({ slug }: { slug: string; size?: DemoSize }) {
  const mounted = useMounted();
  if (!mounted) return <div aria-hidden="true" className="rounded-xl bg-surface-1" style={{ height: HEIGHT[slug] ?? 320 }} />;
  switch (slug) {
    case "rich-editor":
      return <RichEditor defaultValue={RICH_DOC} mentions={MENTIONS} showCount className="min-h-[560px]" />;
    case "template-editor":
      return <TemplateEditor defaultValue={TEMPLATE_DOC} fields={TEMPLATE_FIELDS} collections={TEMPLATE_COLLECTIONS} data={TEMPLATE_DATA} mentions={MENTIONS} />;
    case "slide-layouts":
      return <LayoutsDemo />;
    case "slide-editor":
      return <DeckDemo />;
    case "presentation-mode":
      return <PresentDemo />;
    default:
      return null;
  }
}

function DeckDemo() {
  const [slides, setSlides] = React.useState<Slide[]>(sampleDeck);
  return <SlideEditor title="Les diapositives Dahomey" slides={slides} onSlidesChange={setSlides} />;
}

function LayoutsDemo() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {SLIDE_LAYOUTS.map((l) => (
        <li key={l.id} className="grid gap-2">
          <SlideCanvas slide={{ id: l.id, layout: l.id, data: layoutDefaults(l.id) }} className="overflow-hidden rounded-lg ring-1 ring-border" />
          <p className="flex items-baseline justify-between gap-2 px-0.5 text-[13px]">
            <span className="font-medium">{l.name.fr}</span>
            <code className="font-mono text-[11px] text-muted-foreground">{l.id}</code>
          </p>
        </li>
      ))}
    </ul>
  );
}

function PresentDemo() {
  const [slides] = React.useState<Slide[]>(sampleDeck);
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  return (
    <div className="grid gap-4">
      <SlideCanvas slide={slides[index]} index={index} total={slides.length} className="overflow-hidden rounded-xl ring-1 ring-border" />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={PRIMARY} onClick={() => setOpen(true)}>
          <Play aria-hidden="true" />
          Lancer la présentation
        </button>
        <p className="text-[13px] text-muted-foreground">
          Diapositive {index + 1} sur {slides.length} · « {slideTitle(slides[index])} »
        </p>
      </div>
      <PresentationMode
        open={open}
        onOpenChange={setOpen}
        count={slides.length}
        index={index}
        onIndexChange={setIndex}
        titles={slides.map((s) => slideTitle(s))}
        renderSlide={(i) => <SlideCanvas slide={slides[i]} index={i} total={slides.length} className="h-full" />}
      />
    </div>
  );
}

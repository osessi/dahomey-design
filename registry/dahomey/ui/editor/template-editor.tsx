/*
 * Template editor: a rich editor for documents generated from data. Variables are chips typed with
 * {{ or picked from the side panel; « if » blocks keep their content when a field meets a rule;
 * « for each » blocks repeat theirs for every item of a list; page breaks split the pages. The
 * preview renders the template with sample data through the bounded engine of editor-core.
 */
"use client";

import type { Editor, Range } from "@tiptap/core";
import { Braces, Check, Copy, Eye, PenLine, Repeat, SeparatorHorizontal, Split, TriangleAlert } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { renderTemplate, toSafeHtml, type DocNode, type RenderOptions } from "@/components/dahomey/editor/editor-core";
import { GHOST, LABEL, LiveRegion, Segmented, useControllableState } from "@/components/dahomey/editor/editor-ui";
import { filterItems, RichEditor, RichEditorSurface, useRichEditor, type EditorLocale, type MentionItem, type SuggestItem } from "@/components/dahomey/editor/rich-editor";
import { labelOf, TEMPLATE_NODES, TemplateCatalogProvider, type TemplateCatalog, type TemplateCollection, type TemplateField } from "@/components/dahomey/editor/template-nodes";

export type { TemplateCollection, TemplateField };

export type TemplateMode = "edit" | "preview";

export type TemplateEditorProps = {
  value?: DocNode;
  defaultValue?: DocNode;
  onValueChange?: (doc: DocNode) => void;
  /** The values a template can print. */
  fields: TemplateField[];
  /** The lists a template can repeat over. */
  collections?: TemplateCollection[];
  /** Sample data for the preview. */
  data?: unknown;
  mode?: TemplateMode;
  defaultMode?: TemplateMode;
  onModeChange?: (mode: TemplateMode) => void;
  /** Bounds of the engine: loop items, nesting depth, size. */
  limits?: Pick<RenderOptions, "maxLoopItems" | "maxDepth" | "maxNodes">;
  mentions?: MentionItem[];
  locale?: EditorLocale;
  placeholder?: string;
  className?: string;
};

const COPY = {
  fr: {
    edit: "Modèle",
    preview: "Aperçu",
    mode: "Mode",
    insert: "Insérer",
    fields: "Champs",
    lists: "Listes",
    condition: "Condition",
    conditionHint: "Garde un passage selon un champ",
    loop: "Boucle",
    loopHint: "Répète un passage pour chaque élément",
    pageBreak: "Saut de page",
    pageBreakHint: "La suite sur une nouvelle page",
    variable: "Variable",
    variableHint: "Un champ des données",
    template: "Modèle",
    copyHtml: "Copier le HTML",
    copied: "HTML copié",
    missing: (n: number) => (n === 1 ? "1 champ sans valeur" : `${n} champs sans valeur`),
    complete: "Tous les champs ont une valeur",
    truncated: "Aperçu coupé : une limite de longueur ou d'imbrication est atteinte.",
    editorLabel: "Modèle de document",
    previewLabel: "Aperçu du document",
    placeholder: "Écris ton modèle. Tape {{ pour un champ, / pour les blocs.",
    item: "Élément",
    number: "Numéro dans la liste",
  },
  en: {
    edit: "Template",
    preview: "Preview",
    mode: "Mode",
    insert: "Insert",
    fields: "Fields",
    lists: "Lists",
    condition: "Condition",
    conditionHint: "Keeps a passage depending on a field",
    loop: "Loop",
    loopHint: "Repeats a passage for each item",
    pageBreak: "Page break",
    pageBreakHint: "What follows starts a new page",
    variable: "Variable",
    variableHint: "A field from the data",
    template: "Template",
    copyHtml: "Copy HTML",
    copied: "HTML copied",
    missing: (n: number) => (n === 1 ? "1 field without a value" : `${n} fields without a value`),
    complete: "Every field has a value",
    truncated: "Preview cut: a length or nesting limit was reached.",
    editorLabel: "Document template",
    previewLabel: "Document preview",
    placeholder: "Write your template. Type {{ for a field, / for blocks.",
    item: "Item",
    number: "Number in the list",
  },
} as const;

/** The loop items open at the caret, innermost last. */
function loopsAt(editor: Editor, collections: TemplateCollection[]): TemplateCollection[] {
  const { $from } = editor.state.selection;
  const out: TemplateCollection[] = [];
  for (let d = 1; d <= $from.depth; d++) {
    const n = $from.node(d);
    if (n.type.name !== "loopBlock") continue;
    const c = collections.find((x) => x.path === n.attrs.path);
    if (c) out.push({ ...c, alias: String(n.attrs.alias) || c.alias });
  }
  return out;
}

/** The fields offered at the caret: the loop items' fields first, then the document's. */
function fieldItems(editor: Editor, catalog: TemplateCatalog, insert: (editor: Editor, range: Range, path: string) => void): SuggestItem[] {
  const t = COPY[catalog.locale];
  const loops = loopsAt(editor, catalog.collections);
  const own: SuggestItem[] = loops.flatMap((c) => [
    ...c.fields.map((f) => ({ id: `${c.alias}.${f.key}`, label: f.label, hint: `${c.label} · {{${c.alias}.${f.key}}}`, group: c.label, keywords: [f.key, c.alias], icon: <Repeat />, run: (e: Editor, r: Range) => insert(e, r, `${c.alias}.${f.key}`) })),
    { id: `@number:${c.alias}`, label: t.number, hint: "{{@number}}", group: c.label, keywords: ["numero", "number", "index"], icon: <Repeat />, run: (e: Editor, r: Range) => insert(e, r, "@number") },
  ]);
  const doc: SuggestItem[] = catalog.fields.map((f) => ({ id: f.path, label: f.label, hint: `{{${f.path}}}`, group: f.group ?? t.fields, keywords: [f.path], icon: <Braces />, run: (e, r) => insert(e, r, f.path) }));
  return [...own, ...doc];
}

/**
 * A document template editor with a preview. Type {{ to insert a field, / for conditions, loops and
 * page breaks, or use the side panel. The preview fills the template with `data`; missing values
 * are flagged, and loops, nesting and size are bounded.
 */
export function TemplateEditor(props: TemplateEditorProps) {
  const { fields, collections = [], data, locale = "fr", limits, className } = props;
  const t = COPY[locale];
  const [doc, setDoc] = useControllableState<DocNode>(props.value, props.defaultValue ?? { type: "doc", content: [{ type: "paragraph" }] }, props.onValueChange);
  const [mode, setMode] = useControllableState<TemplateMode>(props.mode, props.defaultMode ?? "edit", props.onModeChange);
  const catalog = React.useMemo<TemplateCatalog>(() => ({ fields, collections, locale }), [fields, collections, locale]);
  const catalogRef = React.useRef(catalog);
  React.useLayoutEffect(() => {
    catalogRef.current = catalog;
  });

  const insertField = React.useCallback((e: Editor, r: Range, path: string) => e.chain().focus().deleteRange(r).insertVariable(path).run(), []);

  const commands = React.useMemo<SuggestItem[]>(() => {
    const group = t.template;
    return [
      { id: "variable", label: t.variable, hint: t.variableHint, group, keywords: ["champ", "field", "{{"], icon: <Braces />, run: (e, r) => e.chain().focus().deleteRange(r).insertContent("{{").run() },
      { id: "condition", label: t.condition, hint: t.conditionHint, group, keywords: ["if", "si", "condition"], icon: <Split />, run: (e, r) => e.chain().focus().deleteRange(r).insertCondition({ path: fields[0]?.path ?? "" }).run() },
      ...(collections.length
        ? [{ id: "loop", label: t.loop, hint: t.loopHint, group, keywords: ["each", "chaque", "for", "repeat"], icon: <Repeat />, run: (e: Editor, r: Range) => e.chain().focus().deleteRange(r).insertLoop({ path: collections[0].path, alias: collections[0].alias }).run() }]
        : []),
      { id: "page-break", label: t.pageBreak, hint: t.pageBreakHint, group, keywords: ["page", "break", "saut"], icon: <SeparatorHorizontal />, run: (e, r) => e.chain().focus().deleteRange(r).setPageBreak().run() },
    ];
  }, [t, fields, collections]);

  const triggers = React.useMemo(
    () => [
      {
        name: "field",
        char: "{{",
        title: t.fields,
        anywhere: true,
        items: (q: string, editor: Editor) => filterItems(fieldItems(editor, catalogRef.current, insertField), q.replace(/\}+$/, ""), 30),
      },
    ],
    [t, insertField],
  );

  const { editor, store } = useRichEditor({
    value: doc,
    onValueChange: setDoc,
    locale,
    mentions: props.mentions,
    commands,
    extensions: TEMPLATE_NODES,
    triggers,
    label: t.editorLabel,
    placeholder: props.placeholder ?? t.placeholder,
  });

  const rendered = React.useMemo(() => (mode === "preview" ? renderTemplate(doc, data, { ...limits, locale }) : null), [mode, doc, data, limits, locale]);

  const [copied, setCopied] = React.useState(false);
  const copyHtml = async () => {
    const html = toSafeHtml(renderTemplate(doc, data, { ...limits, locale, missing: "raw" }).doc);
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const insertAtCaret = (run: (e: Editor) => void) => {
    if (!editor) return;
    if (mode !== "edit") setMode("edit");
    run(editor);
  };

  const groups = React.useMemo(() => {
    const map = new Map<string, TemplateField[]>();
    for (const f of fields) map.set(f.group ?? t.fields, [...(map.get(f.group ?? t.fields) ?? []), f]);
    return [...map.entries()];
  }, [fields, t]);

  return (
    <TemplateCatalogProvider value={catalog}>
      <div className={cn("@container grid gap-3", className)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented
            label={t.mode}
            value={mode}
            onValueChange={setMode}
            options={[
              { value: "edit", label: (<><PenLine aria-hidden="true" />{t.edit}</>) },
              { value: "preview", label: (<><Eye aria-hidden="true" />{t.preview}</>) },
            ]}
          />
          <div className="flex items-center gap-2">
            {rendered && (
              <span className={cn("inline-flex items-center gap-1.5 text-[12px]", rendered.missing.length ? "text-[color-mix(in_oklab,var(--destructive),var(--foreground)_30%)]" : "text-muted-foreground")}>
                {rendered.missing.length ? <TriangleAlert aria-hidden="true" className="size-3.5" /> : <Check aria-hidden="true" className="size-3.5" />}
                {rendered.missing.length ? t.missing(rendered.missing.length) : t.complete}
              </span>
            )}
            <button type="button" onClick={copyHtml} className={GHOST}>
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? t.copied : t.copyHtml}
            </button>
            <LiveRegion message={copied ? t.copied : ""} />
          </div>
        </div>

        <div className="grid gap-3 @[760px]:grid-cols-[minmax(0,1fr)_232px]">
          <div className="min-w-0">
            <div hidden={mode !== "edit"}>
              <RichEditorSurface editor={editor} store={store} locale={locale} className="min-h-[420px]" />
            </div>
            {rendered && (
              <div className="grid gap-2">
                {rendered.truncated && (
                  <p role="status" className="rounded-lg bg-[color-mix(in_oklab,var(--destructive)_10%,transparent)] px-3 py-2 text-[12.5px] text-foreground">
                    {t.truncated}
                  </p>
                )}
                <RichEditor key="preview" value={rendered.doc} editable={false} extensions={TEMPLATE_NODES} locale={locale} label={t.previewLabel} className="min-h-[420px]" />
              </div>
            )}
          </div>

          <aside aria-label={t.insert} className="grid content-start gap-4 rounded-xl bg-surface-1 p-3">
            <div className="grid gap-1">
              <h3 className={cn(LABEL, "px-1 pb-1")}>{t.insert}</h3>
              <PanelButton icon={<Split />} label={t.condition} hint={t.conditionHint} onClick={() => insertAtCaret((e) => e.chain().focus().insertCondition({ path: fields[0]?.path ?? "" }).run())} />
              <PanelButton icon={<SeparatorHorizontal />} label={t.pageBreak} hint={t.pageBreakHint} onClick={() => insertAtCaret((e) => e.chain().focus().setPageBreak().run())} />
            </div>
            {collections.length > 0 && (
              <div className="grid gap-1">
                <h3 className={cn(LABEL, "px-1 pb-1")}>{t.lists}</h3>
                {collections.map((c) => (
                  <PanelButton key={c.path} icon={<Repeat />} label={c.label} hint={`${c.fields.length} ${locale === "fr" ? "champs" : "fields"}`} onClick={() => insertAtCaret((e) => e.chain().focus().insertLoop({ path: c.path, alias: c.alias }).run())} />
                ))}
              </div>
            )}
            {groups.map(([group, list]) => (
              <div key={group} className="grid gap-1">
                <h3 className={cn(LABEL, "px-1 pb-1")}>{group}</h3>
                <ul className="flex flex-wrap gap-1">
                  {list.map((f) => (
                    <li key={f.path}>
                      <button
                        type="button"
                        title={`{{${f.path}}}`}
                        onClick={() => insertAtCaret((e) => e.chain().focus().insertVariable(f.path).run())}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-[color-mix(in_oklab,var(--primary)_12%,transparent)] px-2 font-mono text-[11.5px] font-medium text-[color-mix(in_oklab,var(--primary),var(--foreground)_40%)] transition-colors hover:bg-[color-mix(in_oklab,var(--primary)_20%,transparent)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none"
                      >
                        {labelOf(catalog, f.path)}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </TemplateCatalogProvider>
  );
}

function PanelButton({ icon, label, hint, onClick }: { icon: React.ReactNode; label: string; hint: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none"
    >
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-md border border-border text-muted-foreground [&_svg]:size-3.5">
        {icon}
      </span>
      <span className="grid min-w-0">
        <span className="truncate text-[13px] font-medium">{label}</span>
        <span className="truncate text-[11.5px] text-muted-foreground">{hint}</span>
      </span>
    </button>
  );
}

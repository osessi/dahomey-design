/*
 * The Tiptap nodes of the template editor: a variable chip, a conditional block, a loop block and a
 * page break. Conditions are data (a path, an operator from a fixed list, a value) and loops name a
 * list and its item: nothing here is ever evaluated as code.
 *
 * The four nodes follow the template editor of a document generator written by the author
 * (variables as atoms, « if » and « for each » blocks that wrap content, Mod-Enter page breaks),
 * rebuilt with typed conditions and React node views.
 */
"use client";

import { mergeAttributes, Node } from "@tiptap/core";
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewProps } from "@tiptap/react";
import { Braces, Repeat, Split, Trash2 } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { CONDITION_OPS, opNeedsValue, type ConditionOp } from "@/components/dahomey/editor/editor-core";
import { FOCUS } from "@/components/dahomey/editor/editor-ui";

/* ---------------------------------------------------------------- model */

/** A value a template can print: client.name, invoice.total… */
export type TemplateField = { path: string; label: string; group?: string };
/** A list a template can repeat over, and the fields of one of its items. */
export type TemplateCollection = { path: string; label: string; alias: string; fields: { key: string; label: string }[] };

export type TemplateCatalog = { fields: TemplateField[]; collections: TemplateCollection[]; locale: "fr" | "en" };

const TemplateContext = React.createContext<TemplateCatalog>({ fields: [], collections: [], locale: "fr" });
export const TemplateCatalogProvider = TemplateContext.Provider;
export const useTemplateCatalog = () => React.useContext(TemplateContext);

export const OP_LABELS: Record<"fr" | "en", Record<ConditionOp, string>> = {
  fr: { filled: "est renseigné", empty: "est vide", equals: "est égal à", notEquals: "est différent de", contains: "contient", gt: "est supérieur à", lt: "est inférieur à" },
  en: { filled: "is filled", empty: "is empty", equals: "equals", notEquals: "is not", contains: "contains", gt: "is greater than", lt: "is less than" },
};

/** The label of a path: a field, a loop item's field, or the path itself. */
export function labelOf(catalog: TemplateCatalog, path: string): string {
  const field = catalog.fields.find((f) => f.path === path);
  if (field) return field.label;
  const [head, ...rest] = path.split(".");
  if (head === "@number") return catalog.locale === "fr" ? "Numéro" : "Number";
  if (head === "@index") return catalog.locale === "fr" ? "Index" : "Index";
  for (const c of catalog.collections) if (c.alias === head) return c.fields.find((f) => f.key === rest.join("."))?.label ?? path;
  return path;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    dahomeyTemplate: {
      insertVariable: (path: string) => ReturnType;
      insertCondition: (attrs?: { path?: string; op?: ConditionOp; value?: string }) => ReturnType;
      insertLoop: (attrs: { path: string; alias: string }) => ReturnType;
      setPageBreak: () => ReturnType;
    };
  }
}

/* ------------------------------------------------------------- variable */

export const TemplateVariable = Node.create({
  name: "templateVariable",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      path: { default: "", parseHTML: (el) => el.getAttribute("data-path") ?? "", renderHTML: (a) => ({ "data-path": a.path }) },
      missing: { default: false, rendered: false },
    };
  },
  parseHTML: () => [{ tag: 'span[data-type="template-variable"]' }],
  renderHTML({ node, HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes, { "data-type": "template-variable" }), `{{${node.attrs.path}}}`];
  },
  renderText: ({ node }) => `{{${node.attrs.path}}}`,
  addNodeView() {
    return ReactNodeViewRenderer(VariableView, { as: "span", className: "inline" });
  },
  addCommands() {
    return {
      insertVariable:
        (path) =>
        ({ commands }) =>
          commands.insertContent([
            { type: this.name, attrs: { path } },
            { type: "text", text: " " },
          ]),
    };
  },
});

function VariableView({ node, selected }: ReactNodeViewProps) {
  const catalog = useTemplateCatalog();
  const path = String(node.attrs.path);
  const missing = Boolean(node.attrs.missing);
  return (
    <NodeViewWrapper
      as="span"
      title={`{{${path}}}`}
      data-variable={path}
      className={cn(
        "mx-px inline-flex items-baseline gap-1 rounded-[5px] px-1.5 py-px align-baseline font-mono text-[0.84em] leading-snug font-medium whitespace-nowrap",
        missing
          ? "bg-[color-mix(in_oklab,var(--destructive)_14%,transparent)] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_35%)]"
          : "bg-[color-mix(in_oklab,var(--primary)_15%,transparent)] text-[color-mix(in_oklab,var(--primary),var(--foreground)_40%)]",
        selected && "ring-2 ring-ring",
      )}
    >
      <Braces aria-hidden="true" className="size-3 shrink-0 self-center opacity-70" />
      {missing ? path : labelOf(catalog, path)}
    </NodeViewWrapper>
  );
}

/* ------------------------------------------------------------ condition */

export const ConditionalBlock = Node.create({
  name: "conditionalBlock",
  group: "block",
  content: "block+",
  defining: true,
  isolating: true,
  addAttributes() {
    return {
      path: { default: "", parseHTML: (el) => el.getAttribute("data-path") ?? "", renderHTML: (a) => ({ "data-path": a.path }) },
      op: { default: "filled", parseHTML: (el) => el.getAttribute("data-op") ?? "filled", renderHTML: (a) => ({ "data-op": a.op }) },
      value: { default: "", parseHTML: (el) => el.getAttribute("data-value") ?? "", renderHTML: (a) => ({ "data-value": a.value }) },
    };
  },
  parseHTML: () => [{ tag: 'div[data-type="conditional-block"]' }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-type": "conditional-block" }), 0],
  addNodeView() {
    return ReactNodeViewRenderer(ConditionView);
  },
  addCommands() {
    return {
      insertCondition:
        (attrs = {}) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { path: attrs.path ?? "", op: attrs.op ?? "filled", value: attrs.value ?? "" }, content: [{ type: "paragraph" }] }),
    };
  },
});

const SELECT =
  "h-7 max-w-[180px] min-w-0 cursor-pointer appearance-none truncate rounded-[6px] bg-surface-1/80 px-2 text-[12px] font-medium text-foreground outline-none hover:bg-surface-1 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default";

/** Replaces a wrapping block with its content. */
function unwrap({ editor, node, getPos }: ReactNodeViewProps) {
  const pos = getPos();
  if (typeof pos !== "number") return;
  editor
    .chain()
    .focus()
    .command(({ tr }) => {
      tr.replaceWith(pos, pos + node.nodeSize, node.content);
      return true;
    })
    .run();
}

function BlockHeader({ icon, children, onRemove, removeLabel }: { icon: React.ReactNode; children: React.ReactNode; onRemove?: () => void; removeLabel: string }) {
  return (
    <div contentEditable={false} className="flex flex-wrap items-center gap-1.5 px-2 pt-2 pb-1 text-[12px] text-muted-foreground select-none">
      <span aria-hidden="true" className="grid size-6 place-items-center text-muted-foreground [&_svg]:size-3.5">
        {icon}
      </span>
      {children}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={removeLabel} title={removeLabel} className={cn("ml-auto grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-surface-3 hover:text-foreground [&_svg]:size-3.5", FOCUS)}>
          <Trash2 />
        </button>
      )}
    </div>
  );
}

function ConditionView(props: ReactNodeViewProps) {
  const { node, updateAttributes, editor } = props;
  const catalog = useTemplateCatalog();
  const fr = catalog.locale === "fr";
  const op = String(node.attrs.op) as ConditionOp;
  const path = String(node.attrs.path);
  const editable = editor.isEditable;
  const id = React.useId();
  const inLoopAliases = catalog.collections;
  return (
    <NodeViewWrapper
      data-type="conditional-block"
      className="my-3 rounded-md border border-border"
    >
      <BlockHeader icon={<Split />} onRemove={editable ? () => unwrap(props) : undefined} removeLabel={fr ? "Retirer la condition, garder le texte" : "Remove the condition, keep the text"}>
        <span className="font-semibold text-foreground">{fr ? "Si" : "If"}</span>
        <label htmlFor={`${id}-path`} className="sr-only">
          {fr ? "Champ testé" : "Field tested"}
        </label>
        <select id={`${id}-path`} disabled={!editable} value={path} onChange={(e) => updateAttributes({ path: e.target.value })} className={SELECT}>
          <option value="">{fr ? "Choisir un champ" : "Pick a field"}</option>
          {catalog.fields.map((f) => (
            <option key={f.path} value={f.path}>
              {f.label}
            </option>
          ))}
          {inLoopAliases.map((c) =>
            c.fields.map((f) => (
              <option key={`${c.alias}.${f.key}`} value={`${c.alias}.${f.key}`}>
                {`${c.label} › ${f.label}`}
              </option>
            )),
          )}
          {path && !catalog.fields.some((f) => f.path === path) && !catalog.collections.some((c) => path.startsWith(`${c.alias}.`)) && <option value={path}>{path}</option>}
        </select>
        <label htmlFor={`${id}-op`} className="sr-only">
          {fr ? "Opérateur" : "Operator"}
        </label>
        <select id={`${id}-op`} disabled={!editable} value={op} onChange={(e) => updateAttributes({ op: e.target.value })} className={SELECT}>
          {CONDITION_OPS.map((o) => (
            <option key={o} value={o}>
              {OP_LABELS[catalog.locale][o]}
            </option>
          ))}
        </select>
        {opNeedsValue(op) && (
          <>
            <label htmlFor={`${id}-value`} className="sr-only">
              {fr ? "Valeur" : "Value"}
            </label>
            <input
              id={`${id}-value`}
              disabled={!editable}
              value={String(node.attrs.value ?? "")}
              onChange={(e) => updateAttributes({ value: e.target.value })}
              placeholder={fr ? "valeur" : "value"}
              className={cn(SELECT, "w-[120px] cursor-text")}
            />
          </>
        )}
      </BlockHeader>
      <NodeViewContent className="px-4 pb-3 [&>*+*]:mt-2" />
    </NodeViewWrapper>
  );
}

/* ----------------------------------------------------------------- loop */

export const LoopBlock = Node.create({
  name: "loopBlock",
  group: "block",
  content: "block+",
  defining: true,
  isolating: true,
  addAttributes() {
    return {
      path: { default: "", parseHTML: (el) => el.getAttribute("data-path") ?? "", renderHTML: (a) => ({ "data-path": a.path }) },
      alias: { default: "item", parseHTML: (el) => el.getAttribute("data-alias") ?? "item", renderHTML: (a) => ({ "data-alias": a.alias }) },
    };
  },
  parseHTML: () => [{ tag: 'div[data-type="loop-block"]' }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-type": "loop-block" }), 0],
  addNodeView() {
    return ReactNodeViewRenderer(LoopView);
  },
  addCommands() {
    return {
      insertLoop:
        ({ path, alias }) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { path, alias }, content: [{ type: "paragraph" }] }),
    };
  },
});

function LoopView(props: ReactNodeViewProps) {
  const { node, updateAttributes, editor } = props;
  const catalog = useTemplateCatalog();
  const fr = catalog.locale === "fr";
  const path = String(node.attrs.path);
  const id = React.useId();
  const editable = editor.isEditable;
  return (
    <NodeViewWrapper data-type="loop-block" className="my-3 rounded-md border border-border">
      <BlockHeader icon={<Repeat />} onRemove={editable ? () => unwrap(props) : undefined} removeLabel={fr ? "Retirer la boucle, garder le texte" : "Remove the loop, keep the text"}>
        <span className="font-semibold text-foreground">{fr ? "Pour chaque" : "For each"}</span>
        <label htmlFor={`${id}-list`} className="sr-only">
          {fr ? "Liste répétée" : "List repeated"}
        </label>
        <select
          id={`${id}-list`}
          disabled={!editable}
          value={path}
          onChange={(e) => {
            const c = catalog.collections.find((x) => x.path === e.target.value);
            updateAttributes({ path: e.target.value, alias: c?.alias ?? "item" });
          }}
          className={SELECT}
        >
          {!catalog.collections.some((c) => c.path === path) && <option value={path}>{path || (fr ? "Choisir une liste" : "Pick a list")}</option>}
          {catalog.collections.map((c) => (
            <option key={c.path} value={c.path}>
              {c.label}
            </option>
          ))}
        </select>
        <span className="font-mono text-[11px]">
          {fr ? "élément :" : "item:"} {String(node.attrs.alias)}
        </span>
      </BlockHeader>
      <NodeViewContent className="px-4 pb-3 [&>*+*]:mt-2" />
    </NodeViewWrapper>
  );
}

/* ----------------------------------------------------------- page break */

export const PageBreak = Node.create({
  name: "pageBreak",
  group: "block",
  atom: true,
  selectable: true,
  parseHTML: () => [{ tag: 'div[data-type="page-break"]' }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-type": "page-break", style: "break-after: page" })],
  addNodeView() {
    return ReactNodeViewRenderer(PageBreakView);
  },
  addCommands() {
    return {
      setPageBreak:
        () =>
        ({ chain }) =>
          chain().insertContent({ type: this.name }).focus().run(),
    };
  },
  addKeyboardShortcuts() {
    return { "Mod-Enter": () => this.editor.commands.setPageBreak() };
  },
});

function PageBreakView({ selected }: ReactNodeViewProps) {
  const { locale } = useTemplateCatalog();
  return (
    <NodeViewWrapper data-type="page-break" contentEditable={false} className="my-6 flex items-center gap-3 select-none">
      <span aria-hidden="true" className={cn("h-px flex-1", selected ? "bg-primary" : "bg-border")} />
      <span className={cn("rounded-full px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.06em] uppercase", selected ? "bg-[color-mix(in_oklab,var(--primary)_18%,transparent)] text-foreground" : "bg-surface-2 text-muted-foreground")}>
        {locale === "fr" ? "Saut de page" : "Page break"}
      </span>
      <span aria-hidden="true" className={cn("h-px flex-1", selected ? "bg-primary" : "bg-border")} />
    </NodeViewWrapper>
  );
}

/** The four template nodes, ready for the editor's extension list. */
export const TEMPLATE_NODES = [TemplateVariable, ConditionalBlock, LoopBlock, PageBreak];

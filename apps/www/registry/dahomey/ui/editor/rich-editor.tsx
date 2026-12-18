/*
 * Rich editor: a Tiptap 3 editor with slash commands, a bubble menu for marks and links, tables
 * with a row / column / cell toolbar, and @ mentions. Only Tiptap's free, MIT-licensed extensions.
 *
 * The block set and the menu structure (slash commands at the start of a block, a bubble over a
 * selection, a toolbar for the table under the caret) follow Probo's RichEditor
 * (github.com/getprobo/probo, packages/ui/src/RichEditor, MIT, © 2025 Probo Inc); the code is
 * written anew on @tiptap/suggestion, with the Dahomey look.
 *
 * Probo notice: Copyright (c) 2025 Probo Inc <hello@probo.com>. Permission is hereby granted, free
 * of charge, to any person obtaining a copy of this software and associated documentation files
 * (the "Software"), to deal in the Software without restriction, subject to the condition that the
 * above copyright notice and this permission notice be included in all copies or substantial
 * portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
 */
"use client";

import { Extension, type AnyExtension, type Editor, type Range } from "@tiptap/core";
import Mention from "@tiptap/extension-mention";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import { PluginKey } from "@tiptap/pm/state";
import { CellSelection } from "@tiptap/pm/tables";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import Suggestion, { exitSuggestion, type SuggestionOptions, type SuggestionProps } from "@tiptap/suggestion";
import {
  BetweenHorizontalEnd,
  BetweenHorizontalStart,
  BetweenVerticalEnd,
  BetweenVerticalStart,
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  PanelTop,
  Pilcrow,
  SquareCode,
  Strikethrough,
  Table as TableIcon,
  TableCellsMerge,
  TableCellsSplit,
  TextQuote,
  Trash2,
  Underline as UnderlineIcon,
  Unlink,
} from "lucide-react";
import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { fold, safeHref, type DocNode } from "@/components/dahomey/editor/editor-core";
import { FIELD, MENU_ITEM, POPUP, PROSE, TOOL } from "@/components/dahomey/editor/editor-ui";

/* ----------------------------------------------------------------- copy */

export type EditorLocale = "fr" | "en";

const COPY = {
  fr: {
    placeholder: "Écris, ou tape / pour les commandes et @ pour mentionner",
    label: "Éditeur de texte",
    commands: "Commandes",
    none: "Aucun résultat",
    results: (n: number) => (n === 0 ? "Aucun résultat" : n === 1 ? "1 résultat" : `${n} résultats`),
    groups: { text: "Texte", lists: "Listes", blocks: "Blocs" },
    formatting: "Mise en forme",
    table: "Tableau",
    words: (n: number) => (n === 1 ? "1 mot" : `${n} mots`),
    link: "Lien",
    linkPlaceholder: "https://…",
    linkApply: "Appliquer",
    linkInvalid: "Adresse refusée : http, https, mailto ou tel.",
    unlink: "Retirer le lien",
    people: "Personnes",
  },
  en: {
    placeholder: "Write, or type / for commands and @ to mention",
    label: "Text editor",
    commands: "Commands",
    none: "No results",
    results: (n: number) => (n === 0 ? "No results" : n === 1 ? "1 result" : `${n} results`),
    groups: { text: "Text", lists: "Lists", blocks: "Blocks" },
    formatting: "Formatting",
    table: "Table",
    words: (n: number) => (n === 1 ? "1 word" : `${n} words`),
    link: "Link",
    linkPlaceholder: "https://…",
    linkApply: "Apply",
    linkInvalid: "Address refused: http, https, mailto or tel.",
    unlink: "Remove link",
    people: "People",
  },
} as const;

/* ---------------------------------------------------------- suggestions */

/** One entry of a suggestion menu: a slash command, a person, a field… `run` does the work. */
export type SuggestItem = {
  id: string;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
  group?: string;
  keywords?: string[];
  run: (editor: Editor, range: Range) => void;
};

type SuggestState = { open: boolean; kind: string; title: string; items: SuggestItem[]; rect: DOMRect | null; select: (item: SuggestItem) => void };
const CLOSED: SuggestState = { open: false, kind: "", title: "", items: [], rect: null, select: () => {} };

/** The one open suggestion menu of an editor, shared by the slash, mention and custom triggers. */
export type SuggestStore = ReturnType<typeof createSuggestStore>;
export function createSuggestStore() {
  let state = CLOSED;
  const listeners = new Set<() => void>();
  let keyHandler: ((e: KeyboardEvent) => boolean) | null = null;
  return {
    get: () => state,
    set(next: SuggestState) {
      state = next;
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    setKeyHandler(h: typeof keyHandler) {
      keyHandler = h;
    },
    key: (e: KeyboardEvent) => keyHandler?.(e) ?? false,
  };
}

/** Filters items by a query, accent-insensitive, on the label and keywords; prefix matches first. */
export function filterItems(items: SuggestItem[], query: string, limit = 50): SuggestItem[] {
  const q = fold(query.trim());
  if (!q) return items.slice(0, limit);
  const scored: [number, SuggestItem][] = [];
  for (const item of items) {
    const label = fold(item.label);
    const words = [label, ...(item.keywords ?? []).map(fold), fold(item.id)];
    const score = label.startsWith(q) ? 0 : words.some((w) => w.split(/[\s.-]/).some((p) => p.startsWith(q))) ? 1 : words.some((w) => w.includes(q)) ? 2 : -1;
    if (score >= 0) scored.push([score, item]);
  }
  return scored
    .sort((a, b) => a[0] - b[0])
    .slice(0, limit)
    .map(([, i]) => i);
}

export type SuggestTrigger = {
  /** A unique name, used for the plugin key. */
  name: string;
  char: string;
  title: string;
  items: (query: string, editor: Editor) => SuggestItem[];
  /** Whether the menu may open at this place (not inside code, for example). */
  allow?: (editor: Editor, range: Range) => boolean;
  allowSpaces?: boolean;
  /** Only after a space or at the start of a block (default), or anywhere. */
  anywhere?: boolean;
};

/** A Tiptap extension that opens a suggestion menu on a trigger character, rendered by the shared store. */
export function suggestionExtension(trigger: SuggestTrigger, store: SuggestStore) {
  const pluginKey = new PluginKey(`dh-suggest-${trigger.name}`);
  return Extension.create({
    name: `dhSuggest_${trigger.name.replace(/\W/g, "_")}`,
    addProseMirrorPlugins() {
      const options: SuggestionOptions<SuggestItem, SuggestItem> = {
        editor: this.editor,
        pluginKey,
        char: trigger.char,
        allowSpaces: trigger.allowSpaces ?? false,
        allowedPrefixes: trigger.anywhere ? null : [" ", " "],
        decorationClass: "dh-suggest-query",
        items: ({ query, editor }) => trigger.items(query, editor),
        allow: ({ editor, range, state }) => {
          const $from = state.doc.resolve(range.from);
          if ($from.parent.type.spec.code) return false;
          return trigger.allow ? trigger.allow(editor, range) : true;
        },
        command: ({ editor, range, props }) => props.run(editor, range),
        render: () => {
          const show = (p: SuggestionProps<SuggestItem, SuggestItem>) =>
            store.set({ open: true, kind: trigger.name, title: trigger.title, items: p.items, rect: p.clientRect?.() ?? null, select: (item) => p.command(item) });
          return {
            onStart: show,
            onUpdate: show,
            onKeyDown: ({ event, view }) => {
              if (event.key === "Escape") {
                exitSuggestion(view, pluginKey);
                store.set(CLOSED);
                return true;
              }
              return store.key(event);
            },
            onExit: () => store.set(CLOSED),
          };
        },
      };
      return [Suggestion(options)];
    },
  });
}

/** The floating list of the open suggestion: arrows move, Enter or Tab picks, Escape closes. */
export function SuggestMenu({ store, locale = "fr" }: { store: SuggestStore; locale?: EditorLocale }) {
  const state = React.useSyncExternalStore(store.subscribe, store.get, () => CLOSED);
  const t = COPY[locale];
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null);
  const id = React.useId();

  // A new list starts on its first entry.
  const itemsKey = state.items.map((i) => i.id).join("|");
  const [lastKey, setLastKey] = React.useState(itemsKey);
  if (lastKey !== itemsKey) {
    setLastKey(itemsKey);
    setActive(0);
  }

  const items = state.items;
  const latest = React.useRef({ items, active, select: state.select });
  React.useLayoutEffect(() => {
    latest.current = { items, active, select: state.select };
  });

  React.useEffect(() => {
    store.setKeyHandler((e) => {
      const { items, active, select } = latest.current;
      if (!store.get().open) return false;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!items.length) return true;
        setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
        return true;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        const item = items[active];
        if (!item) return false;
        select(item);
        return true;
      }
      return false;
    });
    return () => store.setKeyHandler(null);
  }, [store]);

  React.useLayoutEffect(() => {
    if (!state.open || !state.rect || !listRef.current) return setPos(null);
    const el = listRef.current;
    const { innerWidth: vw, innerHeight: vh } = window;
    const h = el.offsetHeight;
    const w = el.offsetWidth;
    const below = state.rect.bottom + 6;
    const top = below + h > vh - 8 && state.rect.top - h - 6 > 8 ? state.rect.top - h - 6 : below;
    setPos({ top, left: Math.max(8, Math.min(state.rect.left - 4, vw - w - 8)) });
  }, [state.open, state.rect, itemsKey]);

  React.useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [active]);

  if (!state.open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={listRef}
      className={cn(POPUP, "fixed z-[80] w-[280px] max-w-[calc(100vw-16px)] p-1")}
      style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div role="listbox" id={id} aria-label={state.title} className="max-h-[300px] overflow-y-auto overscroll-contain">
        {items.length === 0 && <p className="px-2 py-2 text-[13px] text-muted-foreground">{t.none}</p>}
        {items.map((item, i) => {
          const heading = item.group && item.group !== items[i - 1]?.group ? item.group : null;
          return (
            <React.Fragment key={item.id}>
              {heading && (
                <div role="presentation" className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">
                  {heading}
                </div>
              )}
              <div
                role="option"
                id={`${id}-${i}`}
                data-index={i}
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => state.select(item)}
                className={cn(MENU_ITEM, "py-1.5")}
              >
                {item.icon && <span className="grid size-7 shrink-0 place-items-center rounded-md bg-surface-2 text-muted-foreground [&_svg]:size-4">{item.icon}</span>}
                <span className="grid min-w-0 flex-1">
                  <span className="truncate font-medium">{item.label}</span>
                  {item.hint && <span className="truncate text-[11.5px] text-muted-foreground">{item.hint}</span>}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {t.results(items.length)}
      </span>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------- slash commands */

/** The block commands of the slash menu. */
export function slashCommands(locale: EditorLocale = "fr"): SuggestItem[] {
  const g = COPY[locale].groups;
  const fr = locale === "fr";
  const chain = (editor: Editor, range: Range) => editor.chain().focus().deleteRange(range);
  return [
    { id: "paragraph", label: fr ? "Texte" : "Text", hint: fr ? "Un paragraphe simple" : "A plain paragraph", group: g.text, keywords: ["paragraph", "paragraphe", "p"], icon: <Pilcrow />, run: (e, r) => chain(e, r).setParagraph().run() },
    { id: "h1", label: fr ? "Titre 1" : "Heading 1", hint: fr ? "Grand titre de section" : "Large section heading", group: g.text, keywords: ["h1", "heading", "title"], icon: <Heading1 />, run: (e, r) => chain(e, r).setHeading({ level: 1 }).run() },
    { id: "h2", label: fr ? "Titre 2" : "Heading 2", hint: fr ? "Titre moyen" : "Medium heading", group: g.text, keywords: ["h2", "heading", "subtitle"], icon: <Heading2 />, run: (e, r) => chain(e, r).setHeading({ level: 2 }).run() },
    { id: "h3", label: fr ? "Titre 3" : "Heading 3", hint: fr ? "Petit titre" : "Small heading", group: g.text, keywords: ["h3", "heading"], icon: <Heading3 />, run: (e, r) => chain(e, r).setHeading({ level: 3 }).run() },
    { id: "quote", label: fr ? "Citation" : "Quote", hint: fr ? "Un passage mis en retrait" : "An indented passage", group: g.text, keywords: ["blockquote", "citation", "quote"], icon: <TextQuote />, run: (e, r) => chain(e, r).toggleBlockquote().run() },
    { id: "bullet", label: fr ? "Liste à puces" : "Bulleted list", hint: fr ? "Des points dans l'ordre libre" : "Points in any order", group: g.lists, keywords: ["ul", "bullet", "puces", "list"], icon: <List />, run: (e, r) => chain(e, r).toggleBulletList().run() },
    { id: "ordered", label: fr ? "Liste numérotée" : "Numbered list", hint: fr ? "Des étapes dans l'ordre" : "Steps in order", group: g.lists, keywords: ["ol", "numbered", "numero", "list"], icon: <ListOrdered />, run: (e, r) => chain(e, r).toggleOrderedList().run() },
    { id: "table", label: fr ? "Tableau" : "Table", hint: fr ? "3 × 3 avec une ligne d'en-tête" : "3 × 3 with a header row", group: g.blocks, keywords: ["table", "grid", "grille"], icon: <TableIcon />, run: (e, r) => chain(e, r).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
    { id: "code", label: fr ? "Bloc de code" : "Code block", hint: fr ? "Du code, à chasse fixe" : "Monospaced code", group: g.blocks, keywords: ["code", "pre", "snippet"], icon: <SquareCode />, run: (e, r) => chain(e, r).toggleCodeBlock().run() },
    { id: "divider", label: fr ? "Séparateur" : "Divider", hint: fr ? "Une ligne entre deux parties" : "A rule between two parts", group: g.blocks, keywords: ["hr", "rule", "separator", "ligne"], icon: <Minus />, run: (e, r) => chain(e, r).setHorizontalRule().run() },
  ];
}

/* ---------------------------------------------------------------- props */

export type MentionItem = { id: string; label: string; hint?: string };

export type RichEditorProps = {
  /** The document as Tiptap JSON. Controlled when given. */
  value?: DocNode;
  defaultValue?: DocNode;
  onValueChange?: (doc: DocNode) => void;
  placeholder?: string;
  /** Read-only when false. */
  editable?: boolean;
  locale?: EditorLocale;
  /** People the @ menu offers. */
  mentions?: MentionItem[];
  /** Extra slash commands, after the built-in ones. */
  commands?: SuggestItem[];
  /** Built-in slash commands to leave out, by id. */
  hideCommands?: string[];
  /** Extra Tiptap extensions (nodes, marks). */
  extensions?: AnyExtension[];
  /** Extra suggestion triggers, sharing the same menu. */
  triggers?: SuggestTrigger[];
  /** Accessible name of the editing surface. */
  label?: string;
  /** Show the word count under the text. */
  showCount?: boolean;
  /** Called once the editor exists, and with null when it goes. */
  onEditor?: (editor: Editor | null) => void;
  className?: string;
  contentClassName?: string;
};

/* --------------------------------------------------------------- editor */

/** Builds the editor and its shared suggestion store from the props. */
export function useRichEditor(props: RichEditorProps) {
  const { locale = "fr", editable = true } = props;
  const t = COPY[locale];
  const [store] = React.useState(createSuggestStore);
  // Sources the extensions read at each keystroke, so a new list does not rebuild the editor.
  const live = React.useRef(props);
  React.useLayoutEffect(() => {
    live.current = props;
  });

  /* eslint-disable react-hooks/refs -- the extensions read the latest props when the user types, never during render */
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editable,
    content: (props.value ?? props.defaultValue ?? "") as never,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": props.label ?? t.label,
        spellcheck: "true",
        class: cn("min-h-[inherit]", props.contentClassName),
      },
    },
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          protocols: ["mailto", "tel"],
          // http(s), mailto, tel and same-site paths; a bare domain (no scheme) is kept, any other scheme is refused.
          isAllowedUri: (url) => safeHref(url) !== null || (typeof url === "string" && !/[\u0000-\u0020\u007f-\u009f]/.test(url) && !/^[a-z][a-z0-9+.-]*:/i.test(url)),
          HTMLAttributes: { rel: "noopener noreferrer nofollow", target: null },
        },
      }),
      TableKit.configure({ table: { resizable: true, cellMinWidth: 80 } }),
      Placeholder.configure({
        placeholder: ({ node }) => (node.type.name === "heading" ? (locale === "fr" ? "Titre" : "Heading") : (live.current.placeholder ?? t.placeholder)),
      }),
      Mention.configure({
        HTMLAttributes: { class: "dh-mention" },
        renderText: ({ node }) => `@${node.attrs.label ?? node.attrs.id}`,
        renderHTML: ({ node, options }) => ["span", { ...options.HTMLAttributes, "data-type": "mention", "data-id": node.attrs.id }, `@${node.attrs.label ?? node.attrs.id}`],
        suggestion: { char: "@", allowSpaces: false, render: () => ({}) },
      }).extend({
        addProseMirrorPlugins() {
          // The mention node keeps its schema; its menu is ours, fed by the `mentions` prop.
          return [];
        },
      }),
      suggestionExtension(
        {
          name: "mention",
          char: "@",
          title: t.people,
          items: (q) =>
            filterItems(
              (live.current.mentions ?? []).map((m) => ({
                id: m.id,
                label: m.label,
                hint: m.hint,
                keywords: m.hint ? [m.hint] : [],
                icon: <span className="text-[11px] font-semibold">{initials(m.label)}</span>,
                run: (editor, range) =>
                  editor
                    .chain()
                    .focus()
                    .insertContentAt(range, [
                      { type: "mention", attrs: { id: m.id, label: m.label } },
                      { type: "text", text: " " },
                    ])
                    .run(),
              })),
              q,
              8,
            ),
          allow: () => (live.current.mentions?.length ?? 0) > 0,
        },
        store,
      ),
      suggestionExtension(
        {
          name: "slash",
          char: "/",
          title: t.commands,
          items: (q) => {
            const hide = new Set(live.current.hideCommands ?? []);
            return filterItems([...slashCommands(locale).filter((c) => !hide.has(c.id)), ...(live.current.commands ?? [])], q);
          },
        },
        store,
      ),
      ...(props.triggers ?? []).map((tr) => suggestionExtension(tr, store)),
      ...(props.extensions ?? []),
    ],
    onUpdate: ({ editor }) => live.current.onValueChange?.(editor.getJSON() as DocNode),
  });
  /* eslint-enable react-hooks/refs */

  // An outside value replaces the text only when it differs from what the editor holds.
  React.useEffect(() => {
    if (!editor || props.value === undefined) return;
    if (JSON.stringify(editor.getJSON()) === JSON.stringify(props.value)) return;
    editor.commands.setContent(props.value as never, { emitUpdate: false });
  }, [editor, props.value]);

  React.useEffect(() => {
    editor?.setEditable(editable, false);
  }, [editor, editable]);

  const onEditor = props.onEditor;
  React.useEffect(() => {
    onEditor?.(editor ?? null);
    return () => onEditor?.(null);
  }, [editor, onEditor]);

  return { editor, store };
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/**
 * A rich text editor: type / for blocks (titles, lists, quote, table, code, divider), @ to mention
 * someone, select text for the bubble of marks and links; inside a table, a toolbar adds and
 * removes rows and columns, merges cells and toggles the header row. Markdown shortcuts work as you
 * type (#, -, 1., >, ```).
 */
export function RichEditor(props: RichEditorProps) {
  const { editor, store } = useRichEditor(props);
  return <RichEditorSurface editor={editor} store={store} {...props} />;
}

/** The editing surface of an editor built with useRichEditor: text, menus and count. */
export function RichEditorSurface({
  editor,
  store,
  locale = "fr",
  editable = true,
  showCount,
  className,
  children,
}: RichEditorProps & { editor: Editor | null; store: SuggestStore; children?: React.ReactNode }) {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} className={cn("relative min-h-[240px] rounded-xl bg-surface-1 px-5 py-4 sm:px-8 sm:py-6", PROSE, className)}>
      {editor && editable && (
        <>
          <Bubble editor={editor} locale={locale} />
          <TableToolbar editor={editor} frame={frame} locale={locale} />
          <SuggestMenu store={store} locale={locale} />
        </>
      )}
      <EditorContent editor={editor} className="min-h-[inherit]" />
      {children}
      {showCount && editor && <WordCount editor={editor} locale={locale} />}
    </div>
  );
}

function WordCount({ editor, locale }: { editor: Editor; locale: EditorLocale }) {
  const words = useEditorState({ editor, selector: ({ editor }) => editor.getText({ blockSeparator: " " }).split(/\s+/).filter(Boolean).length });
  return <p className="mt-4 text-right font-mono text-[11px] text-muted-foreground tabular-nums">{COPY[locale].words(words)}</p>;
}

/* --------------------------------------------------------------- bubble */

function Bubble({ editor, locale }: { editor: Editor; locale: EditorLocale }) {
  const t = COPY[locale];
  const fr = locale === "fr";
  const marks = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      strike: editor.isActive("strike"),
      code: editor.isActive("code"),
      link: editor.isActive("link"),
      href: (editor.getAttributes("link").href as string | undefined) ?? "",
      h1: editor.isActive("heading", { level: 1 }),
      h2: editor.isActive("heading", { level: 2 }),
    }),
  });
  const [linking, setLinking] = React.useState(false);
  const [href, setHref] = React.useState("");
  const [error, setError] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (linking) inputRef.current?.focus();
  }, [linking]);

  const applyLink = () => {
    const raw = href.trim();
    if (!raw) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinking(false);
      return;
    }
    const url = safeHref(raw) ?? (/^[\w-]+(\.[\w-]+)+/.test(raw) ? safeHref(`https://${raw}`) : null);
    if (!url) return setError(true);
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    setLinking(false);
  };

  const tool = (on: boolean, label: string, icon: React.ReactNode, run: () => void, key?: string) => (
    <button type="button" aria-pressed={on} aria-label={label} title={key ? `${label} (${key})` : label} onClick={run} className={TOOL}>
      {icon}
    </button>
  );

  return (
    <BubbleMenu
      editor={editor}
      pluginKey="dhBubble"
      options={{
        placement: "top",
        offset: 8,
        onHide: () => {
          setLinking(false);
          setError(false);
        },
      }}
      shouldShow={({ editor, state }) => {
        const { empty } = state.selection;
        if (!editor.isEditable || empty) return false;
        if (editor.isActive("codeBlock")) return false;
        // A cell selection belongs to the table toolbar.
        if (state.selection instanceof CellSelection) return false;
        return state.doc.textBetween(state.selection.from, state.selection.to).trim().length > 0;
      }}
      
      className={cn(POPUP, "z-[70] flex items-center gap-0.5 p-1")}
    >
      {linking ? (
        <form
          className="flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            applyLink();
          }}
        >
          <input
            ref={inputRef}
            value={href}
            onChange={(e) => {
              setHref(e.target.value);
              setError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                setLinking(false);
                editor.commands.focus();
              }
            }}
            aria-label={t.link}
            aria-invalid={error || undefined}
            aria-describedby={error ? "dh-link-error" : undefined}
            placeholder={t.linkPlaceholder}
            inputMode="url"
            className={cn(FIELD, "h-7 w-[220px] text-[12px]")}
          />
          <button type="submit" className={cn(TOOL, "px-2")}>
            {t.linkApply}
          </button>
          {error && (
            <span id="dh-link-error" role="alert" className="sr-only">
              {t.linkInvalid}
            </span>
          )}
        </form>
      ) : (
        <div role="toolbar" aria-label={t.formatting} className="flex items-center gap-0.5" onKeyDown={rovingArrows}>
          {tool(marks.h1, fr ? "Titre 1" : "Heading 1", <Heading1 />, () => editor.chain().focus().toggleHeading({ level: 1 }).run())}
          {tool(marks.h2, fr ? "Titre 2" : "Heading 2", <Heading2 />, () => editor.chain().focus().toggleHeading({ level: 2 }).run())}
          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
          {tool(marks.bold, fr ? "Gras" : "Bold", <Bold />, () => editor.chain().focus().toggleBold().run(), "⌘B")}
          {tool(marks.italic, fr ? "Italique" : "Italic", <Italic />, () => editor.chain().focus().toggleItalic().run(), "⌘I")}
          {tool(marks.underline, fr ? "Souligné" : "Underline", <UnderlineIcon />, () => editor.chain().focus().toggleUnderline().run(), "⌘U")}
          {tool(marks.strike, fr ? "Barré" : "Strikethrough", <Strikethrough />, () => editor.chain().focus().toggleStrike().run())}
          {tool(marks.code, fr ? "Code" : "Code", <Code />, () => editor.chain().focus().toggleCode().run(), "⌘E")}
          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
          {tool(marks.link, t.link, <LinkIcon />, () => {
            setHref(marks.href);
            setLinking(true);
          })}
          {marks.link && tool(false, t.unlink, <Unlink />, () => editor.chain().focus().extendMarkRange("link").unsetLink().run())}
        </div>
      )}
    </BubbleMenu>
  );
}

/** Left and right arrows move between the buttons of a toolbar. */
function rovingArrows(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
  const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  buttons[(i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
}

/* ---------------------------------------------------------------- table */

/** The toolbar of the table under the caret, pinned above its top edge. */
function TableToolbar({ editor, frame, locale }: { editor: Editor; frame: React.RefObject<HTMLDivElement | null>; locale: EditorLocale }) {
  const fr = locale === "fr";
  const state = useEditorState({
    editor,
    selector: ({ editor }) => {
      if (!editor.isEditable || !editor.isActive("table")) return null;
      const { $from } = editor.state.selection;
      let pos = -1;
      for (let d = $from.depth; d > 0; d--)
        if ($from.node(d).type.name === "table") {
          pos = $from.before(d);
          break;
        }
      return {
        pos,
        canMerge: editor.can().mergeCells(),
        canSplit: editor.can().splitCell(),
        header: Boolean(editor.state.doc.nodeAt(pos)?.firstChild?.firstChild?.type.name === "tableHeader"),
      };
    },
  });
  const [box, setBox] = React.useState<{ top: number; left: number; width: number } | null>(null);

  React.useLayoutEffect(() => {
    // Measuring the table after the DOM changed: a layout effect is the place for it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!state || state.pos < 0 || !frame.current) return setBox(null);
    const dom = editor.view.nodeDOM(state.pos) as HTMLElement | null;
    if (!dom?.getBoundingClientRect) return setBox(null);
    const f = frame.current.getBoundingClientRect();
    const r = dom.getBoundingClientRect();
    setBox({ top: r.top - f.top, left: r.left - f.left, width: r.width });
  }, [state, editor, frame]);

  if (!state || !box) return null;
  const chain = () => editor.chain().focus();
  const b = (label: string, icon: React.ReactNode, run: () => void, opts: { danger?: boolean; disabled?: boolean; pressed?: boolean } = {}) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={opts.disabled}
      aria-pressed={opts.pressed}
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
      className={cn(TOOL, opts.danger && "hover:bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] hover:text-destructive")}
    >
      {icon}
    </button>
  );
  return (
    <div
      role="toolbar"
      aria-label={COPY[locale].table}
      onKeyDown={rovingArrows}
      className={cn(POPUP, "absolute z-[60] flex -translate-y-full items-center gap-0.5 p-1")}
      style={{ top: box.top - 6, left: box.left, maxWidth: Math.max(box.width, 240) }}
    >
      {b(fr ? "Ligne au-dessus" : "Row above", <BetweenHorizontalStart />, () => chain().addRowBefore().run())}
      {b(fr ? "Ligne en dessous" : "Row below", <BetweenHorizontalEnd />, () => chain().addRowAfter().run())}
      {b(fr ? "Colonne à gauche" : "Column left", <BetweenVerticalStart />, () => chain().addColumnBefore().run())}
      {b(fr ? "Colonne à droite" : "Column right", <BetweenVerticalEnd />, () => chain().addColumnAfter().run())}
      <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
      {b(fr ? "Ligne d'en-tête" : "Header row", <PanelTop />, () => chain().toggleHeaderRow().run(), { pressed: state.header })}
      {b(fr ? "Fusionner les cellules" : "Merge cells", <TableCellsMerge />, () => chain().mergeCells().run(), { disabled: !state.canMerge })}
      {b(fr ? "Scinder la cellule" : "Split cell", <TableCellsSplit />, () => chain().splitCell().run(), { disabled: !state.canSplit })}
      <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
      {b(fr ? "Supprimer la ligne" : "Delete row", <Minus className="rotate-0" />, () => chain().deleteRow().run(), { danger: true })}
      {b(fr ? "Supprimer la colonne" : "Delete column", <Minus className="rotate-90" />, () => chain().deleteColumn().run(), { danger: true })}
      {b(fr ? "Supprimer le tableau" : "Delete table", <Trash2 />, () => chain().deleteTable().run(), { danger: true })}
    </div>
  );
}

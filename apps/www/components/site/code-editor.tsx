"use client";

import * as React from "react";
import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { bracketMatching, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from "@codemirror/view";
import { codeHighlighter } from "./highlight";

export type CodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the text area. */
  label: string;
};

/**
 * A small CodeMirror 6 editor for TSX, coloured like the static code blocks.
 * `value` only resets the document when it differs from what the editor holds
 * (e.g. « Réinitialiser »), so typing never moves the cursor.
 */
export default function CodeEditor({ value, onChange, label }: CodeEditorProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const view = React.useRef<EditorView | null>(null);
  const change = React.useRef(onChange);
  React.useEffect(() => {
    change.current = onChange;
  }, [onChange]);

  React.useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          history(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          javascript({ jsx: true, typescript: true }),
          syntaxHighlighting(codeHighlighter),
          EditorView.theme({ "&": { maxHeight: "440px" }, ".cm-scroller": { overflow: "auto" } }),
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
          EditorView.contentAttributes.of({ "aria-label": label, "data-testid": "code-editor" }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) change.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    return () => {
      editor.destroy();
      view.current = null;
    };
    // The editor is created once; `value` changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label]);

  React.useEffect(() => {
    const editor = view.current;
    if (!editor) return;
    const current = editor.state.doc.toString();
    if (current !== value) editor.dispatch({ changes: { from: 0, to: current.length, insert: value } });
  }, [value]);

  return <div ref={host} />;
}

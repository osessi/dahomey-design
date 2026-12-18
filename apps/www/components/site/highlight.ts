import { highlightCode, tagHighlighter, tags as t } from "@lezer/highlight";
import { parser } from "@lezer/javascript";

/**
 * Syntax classes shared by the static code blocks and the live editor, so
 * both read the same. Colours live in item-page.css (`.hl-*`).
 */
export const codeHighlighter = tagHighlighter([
  { tag: [t.keyword, t.modifier, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword], class: "hl-k" },
  { tag: [t.string, t.special(t.string), t.attributeValue, t.regexp], class: "hl-s" },
  { tag: [t.lineComment, t.blockComment, t.comment], class: "hl-c" },
  { tag: [t.typeName, t.tagName, t.className, t.standard(t.tagName)], class: "hl-t" },
  { tag: [t.number, t.bool, t.null, t.atom], class: "hl-n" },
  { tag: [t.attributeName, t.propertyName], class: "hl-a" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], class: "hl-f" },
  { tag: [t.punctuation, t.angleBracket, t.bracket, t.operator, t.separator], class: "hl-p" },
]);

const tsx = parser.configure({ dialect: "jsx ts" });
const css = /\.css$/;

/** One line of highlighted code: [text, class] pairs, class "" for plain text. */
export type CodeLine = [string, string][];

/** Splits TSX / TS source into highlighted lines. Other files come back plain. */
export function highlightLines(code: string, file = "x.tsx"): CodeLine[] {
  if (css.test(file)) return code.split("\n").map((line) => (line ? [[line, ""]] : []));
  const lines: CodeLine[] = [[]];
  highlightCode(
    code,
    tsx.parse(code),
    codeHighlighter,
    (text, classes) => lines[lines.length - 1].push([text, classes]),
    () => lines.push([]),
  );
  return lines;
}

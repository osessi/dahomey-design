// The licence notice every imported file carries, with "use client" kept first.

const MARK = "Adapted for Dahomey Design";

export function noticeLines({ title, source, licence }) {
  // A source whose author published no licence carries its own notice instead (never an invented licence).
  const terms = licence.notice ? `${licence.notice.replace(/\.$/, "")}.` : `${licence.copyright.replace(/\.$/, "")}. ${licence.spdx} licence.`;
  return [`${title}, from ${source.name} (${source.homepage}).`, terms, `${MARK}: Dahomey tokens and paths. See THIRD_PARTY.md.`];
}

/** Adds the notice once; a file that already has it is returned unchanged. */
export function addLicenceHeader(code, file, info) {
  if (code.includes(MARK)) return code;
  const lines = noticeLines(info);
  if (/\.css$/.test(file)) return `/*\n${lines.map((l) => ` * ${l}`).join("\n")}\n */\n${code}`;
  if (!/\.(tsx?|jsx?|mjs)$/.test(file)) return code;
  const block = `/**\n${lines.map((l) => ` * ${l}`).join("\n")}\n */\n`;
  // Directives ("use client", "use strict"…) must stay the first statement of the file.
  const directive = code.match(/^(?:\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*))*\s*(["'])use (client|server|strict)\1;?[^\n]*\n/);
  if (directive) {
    const head = directive[0];
    const rest = code.slice(head.length).replace(/^\n+/, "");
    return `${head.trimStart()}\n${block}\n${rest}`;
  }
  return `${block}\n${code.replace(/^\n+/, "")}`;
}

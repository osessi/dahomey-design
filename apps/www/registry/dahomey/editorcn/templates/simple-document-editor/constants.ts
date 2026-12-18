/**
 * Éditeur de document, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AlignCenter, AlignJustify, AlignLeft, AlignRight } from "lucide-react";

import type { DocumentCollaborator } from "./types";

export const SAMPLE_CONTENT = `
<p>We're rebuilding the first-run experience so new teams reach their first shared document in under <mark>two minutes</mark>. This page tracks scope, decisions and open questions.</p>
<h2>Goals</h2>
<ul>
  <li><p>Cut the setup flow from seven steps to three</p></li>
  <li><p>Invite teammates before the first document is created</p></li>
  <li><p>Replace the empty state with three starter templates</p></li>
</ul>
<h2>Milestones</h2>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true"><p>Interview twelve teams who churned in week one</p></li>
  <li data-type="taskItem" data-checked="true"><p>Prototype the three-step flow</p></li>
  <li data-type="taskItem" data-checked="false"><p>Usability test with <strong>five</strong> new teams</p></li>
  <li data-type="taskItem" data-checked="false"><p>Ship behind the <code>onboarding-v2</code> flag</p></li>
</ul>
<h2>Feature flag</h2>
<pre><code class="language-typescript">export const isOnboardingV2 = (team: Team) =&gt;
  flags.enabled("onboarding-v2", { teamId: team.id });</code></pre>
<blockquote><p>"I didn't know what to write first, so I closed the tab."</p></blockquote>
<h2>Open questions</h2>
<p>Should templates be picked by role or by use case? Research leans towards use case, but sales wants role-based starters for enterprise trials.</p>
`;

export const SAMPLE_COLLABORATORS: DocumentCollaborator[] = [
  { name: "Ava Thompson" },
  { name: "Noah Kim" },
  { name: "Lena Novak" },
];

export const TEXT_STYLES = [
  { className: "", label: "Paragraphe", value: "0" },
  { className: "font-bold", label: "Titre 1", value: "1" },
  { className: "font-semibold", label: "Titre 2", value: "2" },
  { className: "font-medium", label: "Titre 3", value: "3" },
] as const;

export const ALIGNMENTS = [
  { Icon: AlignLeft, label: "Gauche", value: "left" },
  { Icon: AlignCenter, label: "Centre", value: "center" },
  { Icon: AlignRight, label: "Droite", value: "right" },
  { Icon: AlignJustify, label: "Justifié", value: "justify" },
] as const;

export const FONTS = [
  { label: "Sans", value: "" },
  { label: "Serif", value: "ui-serif, Georgia, serif" },
  { label: "Mono", value: "ui-monospace, SFMono-Regular, Menlo, monospace" },
] as const;

export const TEXT_COLORS = [
  { label: "Gray", value: "var(--muted-foreground)" },
  { label: "Red", value: "var(--destructive)" },
  { label: "Orange", value: "var(--primary)" },
  { label: "Green", value: "var(--brand-3)" },
  { label: "Blue", value: "var(--primary)" },
  { label: "Purple", value: "var(--brand-2)" },
];

export const HIGHLIGHTS = [
  { label: "Yellow highlight", value: "color-mix(in srgb, var(--primary) 40%, transparent)" },
  { label: "Green highlight", value: "color-mix(in srgb, var(--brand-3) 35%, transparent)" },
  { label: "Blue highlight", value: "color-mix(in srgb, var(--primary) 35%, transparent)" },
  { label: "Pink highlight", value: "color-mix(in srgb, var(--brand-2) 35%, transparent)" },
  { label: "Purple highlight", value: "color-mix(in srgb, var(--brand-2) 35%, transparent)" },
];

export const SHORTCUTS = [
  {
    items: [
      ["Bold", "Mod+B"],
      ["Italic", "Mod+I"],
      ["Underline", "Mod+U"],
      ["Strikethrough", "Mod+Shift+S"],
      ["Inline code", "Mod+E"],
      ["Highlight", "Mod+Shift+H"],
      ["Superscript", "Mod+."],
      ["Subscript", "Mod+,"],
      ["Link", "Mod+K"],
      ["Heading 1 to 3", "Mod+Alt+1"],
      ["Task list", "Mod+Shift+9"],
      ["Indent", "Tab"],
    ],
    title: "Formatting",
  },
  {
    items: [
      ["Heading", "#"],
      ["Bullet list", "-"],
      ["Numbered list", "1."],
      ["Task list", "[ ]"],
      ["Quote", ">"],
      ["Code block", "```"],
      ["Divider", "---"],
    ],
    title: "Markdown",
  },
] as const;

export const SCROLLBAR =
  "[scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent";

export const CANVAS =
  "bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))]!";

export const SCROLL_SHADOWS = {
  background: [
    "linear-gradient(to right, var(--background) 30%, transparent) left / 2.5rem 100% no-repeat local",
    "linear-gradient(to left, var(--background) 30%, transparent) right / 2.5rem 100% no-repeat local",
    "radial-gradient(farthest-side at 0 50%, rgb(0 0 0 / 0.14), transparent) left / 0.75rem 100% no-repeat scroll",
    "radial-gradient(farthest-side at 100% 50%, rgb(0 0 0 / 0.14), transparent) right / 0.75rem 100% no-repeat scroll",
    "var(--background)",
  ].join(", "),
};

export const ACTIVE_ITEM =
  "rounded-md py-1 pl-2 text-[13px] data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground data-checked:bg-accent data-checked:text-accent-foreground [&>span:first-child]:hidden [&_svg:not([class*='size-'])]:size-3.5";

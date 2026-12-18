# Ghost UI import

Source: https://ghost-ui.com (https://raw.githubusercontent.com/collectivecreation/ghost-ui/41cb8ecf71e00bc5e1e757373e2b30c3295428aa/registry.json). Licence: MIT, Copyright (c) 2026 Ghost UI.

| | count |
| --- | --- |
| items in the source registry | 142 |
| imported | 4 |
| flagged for review | 1 |
| excluded | 114 |

## Categories

- Cartes: 1
- Formulaires: 2
- Exercices: 1

## Notes

- Read at commit 41cb8ecf71e00bc5e1e757373e2b30c3295428aa of https://github.com/collectivecreation/ghost-ui (registry.json, its files, design-system/tokens.css, apps/web/src/demos for the previews).
- Kept: the pieces with no Dahomey equivalent; Ghost's primitives install with them as parts (not listed).

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- ghostui-postcard: gradient

## Excluded

- not needed by a listed item (24): ghost-theme, ghost-typeset, chat-model, utils, chat-input-policy, message-parts, chat-adapter-tanstack, chat-adapter-ai-sdk, snippet-copy, selection-group-internal, emoji-icon-picker-core, emoji-icon-picker-react, emoji-icon-picker-adapters, emoji-icon-picker-accent, emoji-icon-picker-data, emoji-icon-picker-provider, emoji-icon-picker-lucide, chat-runtime, chat-runtime-react, chat-normalizers, chat-adapter-ag-ui, chat-adapter-langchain, chat-adapter-eve, graph-model
- duplicate: Dahomey tag fields (1): tag-input
- duplicate: primitive Dahomey already ships (72): avatar, empty-state, banner, layer-card, breadcrumb, table, autocomplete, combobox, badge, command, snippet, tree-view, scroll-spy, table-of-contents, message, marker, file-upload, attachment, composer, input-group, textarea, activity, collapsible, citation, popover, conversation, questionnaire, fieldset, tool, markdown, chat, meter, snippet-preview, pagination, date-picker, slider, rating, dropdown-menu, context-menu, menubar, navigation-menu, toast, toggle, toggle-group, toolbar, todo-list, message-scroller, message-sender, message-actions, card, item, aspect-ratio, skeleton, carousel, resizable, choice-group, tag-item, tag-group, transcript, accordion, alert-dialog, form, switch, otp-field, preview-card, sidebar, stepper, timeline, node-card, node-port, node-path, edge-path
- duplicate: Dahomey calendars (1): calendar
- duplicate: Dahomey date fields (1): date-input
- duplicate: Dahomey data tables (1): data-grid
- duplicate: hairline/signature-pad (1): signature
- duplicate: Dahomey charts (1): chart
- forbidden effect: text sheen sweep (1): shimmer
- duplicate: knowns/emoji-picker (1): emoji-icon-picker
- needs a dependency the site does not ship: wavesurfer.js (2): audio-player, audio-recorder
- duplicate: avara/time-picker (1): time-input
- duplicate: devl/time-wheel (1): time-picker
- needs a dependency the site does not ship: @react-three/fiber (liquid-glass voice orb) (1): voice-indicator
- duplicate: cojeev/number-input (1): number-field
- duplicate: devl/kanban-board (1): kanban
- needs a dependency the site does not ship: @dagrejs/dagre (1): diagram
- needs a dependency the site does not ship: @xyflow/react (2): graph-viewport, node-canvas


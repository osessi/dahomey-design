# fibo import

Source: https://fibo.toribryan.com (https://fibo.toribryan.com/r/registry.json). Licence: MIT, Copyright (c) 2026 Tori Bryan.

| | count |
| --- | --- |
| items in the source registry | 58 |
| imported | 6 |
| flagged for review | 4 |
| excluded | 34 |

## Categories

- Avatars: 1
- Chargement: 1
- Conversation: 1
- Navigation: 2
- Visuels: 1

## Notes

- Registry https://fibo.toribryan.com/r/ (built from https://github.com/toribryan/fibo at 46cf883deff8a459b5ffe90c5043e38621b32f16); SHA-256 of each JSON in sources/fibo.provenance.json.
- Only fibo's own components and blocks Dahomey did not have are listed; its primitives install with them.
- Installable, not listed (duplicate): annotated-text, twin of the annotated title, highlighter and margin notes already listed (Dahomey motion, caliperui, cojeev).
- Installable, not listed (duplicate): reactions, twin of Dahomey's reaction picker and like button (devl, beUI).
- Installable, not listed (duplicate): typing-indicator, twin of devl/typing-indicators and uibrik/typing-dots.
- Installable, not listed (duplicate): message-list, twin of Dahomey's chat thread.
- Installable, not listed (duplicate): chat-composer, twin of Dahomey's AI composer and assistant-ui's composer.
- Installable, not listed (duplicate): filter-menu, twin of knowns/filter-chips and devl/smart-search.
- Installable, not listed (duplicate): map-pin, twin of uai/map-marker (pin with a place card).
- Installable, not listed (duplicate): settings-page, twin of bjork/app-settings (profile, notifications, account in tabs).
- Installable, not listed (duplicate): calendar, twin of Dahomey's calendar and agenda month view.
- Installable, not listed (duplicate): date-picker, twin of Dahomey's date and range pickers.
- Installable, not listed (duplicate): command-menu, twin of Dahomey's command palette.
- Installable, not listed (duplicate): toast, twin of Dahomey's toast.
- Installable, not listed (duplicate): drop-zone, twin of Dahomey's file upload.
- Installable, not listed (duplicate): attachment, twin of Dahomey's file chips (Hairline).
- Installable, not listed (duplicate): search-input, twin of Dahomey's search field.
- Installable, not listed (duplicate): empty-state, twin of Dahomey's empty states.
- Installable, not listed (duplicate): status-dot, twin of Dahomey's status badge.
- Installable, not listed (duplicate): count, twin of a number formatter, nothing to show on its own.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- fibo-floating-nav: gradient, glass
- fibo-integration-visual: gradient
- fibo-pixel-snail: gradient
- fibo-sticker-avatar: glow, canvas colours

## Excluded

- a primitive Dahomey already ships, needed by no listed item (19): alert-dialog, checkbox, dialog, field, input, label, menu, pagination, progress, radio-group, select, separator, sheet, skeleton, slider, switch, tabs, textarea, tooltip
- quality: at rest only a row of tick marks (the swell shows on hover), like beUI's preview rail (1): chapter-scrubber
- needs @tanstack/react-table 9 (Dahomey has 8); a duplicate of Dahomey's data table anyway (1): data-table
- needs @tiptap/extensions, absent from the site; a duplicate of editorcn's rich text field anyway (1): rich-text-editor
- documents fibo's own palette (neutral-200, white / 10%…): nothing to show with Dahomey's tokens (1): token-flow
- an aluminium recorder drawn with metal gradients and engraved with the fibo wordmark (brand, skeuomorphic material) (1): voice-memo
- quality 3 and a near twin of the app shells already listed (ecrans-coques): a header, three project cards and a lot of empty frame at rest (1): app-shell
- theme: Dahomey has its own themes (3): theme, theme-mechanical, theme-electrical
- needs sheet, which is excluded (a primitive Dahomey already ships, needed by no listed item) (2): chat-composer, date-picker
- needs checkbox, which is excluded (a primitive Dahomey already ships, needed by no listed item) (1): filter-menu
- needs separator, which is excluded (a primitive Dahomey already ships, needed by no listed item) (1): message-list
- needs progress, which is excluded (a primitive Dahomey already ships, needed by no listed item) (1): toast
- needs alert-dialog, which is excluded (a primitive Dahomey already ships, needed by no listed item) (1): settings-page


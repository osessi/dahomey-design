# mangacn import

Source: https://mangacn.romain-sonnet.fr (https://raw.githubusercontent.com/Romcharted/mangacn/7b482e7df4f3cb93089ca9706f3f5401d56961b3/registry.json). Licence: MIT, Copyright (c) 2026 Romcharted.

| | count |
| --- | --- |
| items in the source registry | 128 |
| imported | 41 |
| flagged for review | 4 |
| excluded | 82 |

## Categories

- Bulles et dialogues: 5
- Trames et effets: 8
- Cases et lettrage: 6
- Lecture: 8
- Séries et volumes: 8
- Interface: 5
- Pages: 1

## Notes

- Read at commit 7b482e7df4f3cb93089ca9706f3f5401d56961b3 of https://github.com/Romcharted/mangacn (registry.json, the files it lists, site/src/demos for the previews).
- Kept: the manga pieces and the story landing block; the restyled shadcn primitives are Dahomey primitives already, and most need shadcn components the site does not ship.
- Stylesheet rewritten onto Dahomey tokens (mangacn-css.mjs); OFL faces not added (Geist).
- Preview pictures: the showcase's AI-generated « Mapless » series, copied to public/demo-media/mangacn/.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- mangacn-stamp: gradient
- mangacn-banner: gradient
- mangacn-toned-image: gradient
- mangacn-vertical-text: gradient

## Excluded

- font only (SIL OFL, not added): Atkinson Hyperlegible Next (1): font-body
- font only (SIL OFL, not added): Patrick Hand SC (1): font-lettering
- font only (SIL OFL, not added): Dela Gothic One (1): font-sfx
- font only (SIL OFL, not added): Zen Kaku Gothic New (1): font-japanese
- duplicate: restyled shadcn primitive: Dahomey ships its own (63): input, select, checkbox, switch, skeleton, sonner, card, tabs, table, accordion, dialog, tooltip, textarea, label, field, radio-group, slider, alert, alert-dialog, popover, hover-card, dropdown-menu, sheet, avatar, progress, separator, pagination, breadcrumb, empty, bubble, message, typography, command, toggle, toggle-group, button-group, scroll-area, collapsible, navigation-menu, sidebar, item, kbd, chart, data-table, input-group, native-select, context-menu, menubar, resizable, aspect-ratio, drawer, carousel, combobox, input-otp, calendar, date-picker, attachment, marker, message-scroller, questionnaire, trace, code-block, direction
- needs shadcn components the site does not ship: popover (shadcn) (1): reaction-picker
- brand marks: its preview is « Continue with Google / Apple » with the official marks; Dahomey's sign-in buttons exist already (1): social-button
- needs shadcn components the site does not ship: block built on shadcn primitives the site does not ship (field, sheet, sidebar, data-table, input-group…) (13): dashboard, tasks, landing-page, ai-chat, manga-reader, author-site, portfolio, catalog, sign-in, verify-code, reset-password, sign-up, forgot-password


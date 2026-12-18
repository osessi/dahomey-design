# pdfcn import

Source: https://pdfcn.dev (https://github.com/shadcn-labs/pdfcn (apps/web/public/r, Takumi base)). Licence: MIT, Copyright (c) 2026 Shadcn Labs.

| | count |
| --- | --- |
| items in the source registry | 55 |
| imported | 40 |
| flagged for review | 0 |
| excluded | 0 |

## Categories

- Factures: 6
- Rapports: 4
- Documents: 10
- Composants PDF: 11
- Thèmes d'impression: 9

## Notes

- Read at commit 0a169c96667b1dadb9f951f308b6cd9bd0d96e84 of https://github.com/shadcn-labs/pdfcn: apps/web/public/r (built registry) and apps/web/examples/takumi (docs examples).
- Forme base (forme/*, 46 items) not imported: the same 20 documents and 24 components rendered by another engine.
- New site dependency: takumi-pdf (MIT OR Apache-2.0), for its 1 kB `takumi-pdf/primitives` entry (page counters) that the page-number component imports; the WASM renderer is not bundled by the site.

## Flagged for review

None.


## Excluded

None.

## Notes per item

- pdf-theme-professional: unresolved import @/registry/themes
- pdf-theme-modern: unresolved import @/registry/themes
- pdf-theme-minimal: unresolved import @/registry/themes
- pdf-theme-executive: unresolved import @/registry/themes
- pdf-theme-corporate: unresolved import @/registry/themes
- pdf-theme-elegant: unresolved import @/registry/themes
- pdf-theme-vivid: unresolved import @/registry/themes
- pdf-theme-forest: unresolved import @/registry/themes
- pdf-theme-blueprint: unresolved import @/registry/themes


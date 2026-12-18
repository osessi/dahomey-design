# Registry importer

`node scripts/import-registry/import.mjs <source> [--refresh] [--offline]` imports a third-party shadcn
registry described by `sources/<source>.mjs`. The header of `import.mjs` lists what it writes. `check.mjs`
type-checks the imported files and demos, and `contact-sheet.mjs` renders the review sheets.

## Filing by usage (required for every import)

The sidebar is organised by usage, not by source. Its tree (universes, sections and sub-sections, with
French labels, lucide icons and stable ids) lives in `apps/www/lib/usage/taxonomy.json`. Every imported
item joins exactly one sub-section, and the source's own page stays reachable under « Par source ».

The importer writes each item's sub-section as `usage` in `apps/www/lib/imported/<source>/meta.json`. The
sidebar counts and the generated pages `/catalogue/<section>/<sub-section>` are built from that field.

### Mapping a new source

Add one block for the source to `SOURCE_MAP` in `usage/sources.mjs`, with one entry per sub-category the
source declares (`categories` in `sources/<source>.mjs`):

```js
mysource: {
  boutons: "blocs-boutons",     // a clean sub-category: every item goes to this sub-section
  composants: "~a-cartes",      // a mixed one: each item goes through the keyword rules first,
},                              // and a-cartes is only the fallback when no rule matches
```

- Sub-section ids are the `id`s in `taxonomy.json`, for example `blocs-tarifs`, `f-interrupteurs` or
  `an-texte`.
- Use `~` for any sub-category that mixes uses. The rules in `usage/rules.mjs` read the item's slug and
  title first, then the first sentence of its description.
- When the rules cannot decide an item, add it to `OVERRIDES`: `"mysource/slug": "sub-id"`.
- `SPLITS` cuts a sub-section that grows too large (more than about 150 items) into narrower ones.

The import **fails** in three cases: a sub-category has no destination, it points to an unknown
sub-section, or an item lands in an unknown sub-section. Nothing is ever filed by accident.

### Checking

- `node scripts/import-registry/usage/classify.mjs --list` writes the `usage` fields again for every
  source. It also lists the items filed by default (no rule matched). Look at each of them in a contact
  sheet, then confirm it or move it with an override.
- `node scripts/import-registry/usage/classify.mjs --check` fails when a field is missing or stale.
  `apps/www/lib/usage/usage.test.ts` runs the same check in the unit tests, and also checks that every
  sidebar entry has its own lucide icon and that every count is real.

### When no sub-section fits

Never force an item into a near miss, and never create a catch-all (« Divers », « Autres »…). Propose a
new sub-section in the import report instead. Once it is agreed, add it to `taxonomy.json` (unique id, French
label, unique lucide icon, also listed in `apps/www/components/site/usage-icons.ts`).

First-party items (Dahomey's own components, blocks, motion, agenda…) are filed in
`apps/www/lib/usage/first-party.ts`.

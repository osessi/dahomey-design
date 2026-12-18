# themes.dev UI import

Source: https://www.themes.dev/ui (https://raw.githubusercontent.com/themesdev/ui/3e2155b9553b20bd7b49877f318f82ae024ab8e6/r/registry.json). Licence: MIT, Copyright (c) 2026 themes.dev.

| | count |
| --- | --- |
| items in the source registry | 82 |
| imported | 24 |
| flagged for review | 3 |
| excluded | 56 |

## Categories

- Héros: 1
- En-têtes de site: 1
- Pages de documentation: 1
- Pages de boutique: 2
- Sections de présentation: 5
- Tarifs et comparatifs: 2
- Chiffres clés: 1
- Témoignages: 1
- Questions fréquentes: 1
- Appels à l'action: 1
- Logos de clients: 1
- Newsletter: 1
- Contact: 1
- Actualités et articles: 1
- Nouveautés: 1
- Pieds de page: 1
- Connexion: 1
- Lecture à voix haute: 1

## Notes

- Repository https://github.com/themesdev/ui, commit 3e2155b9553b20bd7b49877f318f82ae024ab8e6: the free registry (r/*.json, 82 items) and the examples. themes.dev's Studio, UI Pro and paid templates are not in it and were never fetched.
- The 34 shadcn/ui components of the registry are Dahomey primitives already; the Astro kit (15 items) is not React.
- Demo photographs (hosted on themes.dev, not in the MIT repository) are replaced by Dahomey's own pictures.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- themesdev-card-carousel: gradient
- themesdev-lift-card: gradient
- themesdev-feature-grid: gradient

## Excluded

- shadcn/ui's own component (an install line and an example): a Dahomey primitive already (34): button (shadcn/ui), badge (shadcn/ui), input (shadcn/ui), textarea (shadcn/ui), label (shadcn/ui), field (shadcn/ui), checkbox (shadcn/ui), switch (shadcn/ui), card (shadcn/ui), separator (shadcn/ui), alert (shadcn/ui), kbd (shadcn/ui), avatar (shadcn/ui), tabs (shadcn/ui), dialog (shadcn/ui), dropdown-menu (shadcn/ui), select (shadcn/ui), tooltip (shadcn/ui), toast (shadcn/ui), radio-group (shadcn/ui), pagination (shadcn/ui), breadcrumb (shadcn/ui), skeleton (shadcn/ui), table (shadcn/ui), accordion (shadcn/ui), progress (shadcn/ui), slider (shadcn/ui), popover (shadcn/ui), command-menu (shadcn/ui), drawer (shadcn/ui), empty-state (shadcn/ui), carousel (shadcn/ui), icon (shadcn/ui), segmented (shadcn/ui)
- duplicate: search fields already listed (Andromeda « Champ de recherche », Dahomey input) (1): search-field
- duplicate: documentation sidebars already listed (devl « Site de documentation », Knowns documentation template) (1): sidebar-nav
- quality: plain rows of links with a chevron, below the bar (1): link-list
- duplicate: tags and removable chips already listed (Dahomey badge, ReactFrame « tag-input », Watermelon badges) (1): tag
- duplicate: filter bars already listed (Knowns « Filtres en pastilles », ReactFrame « Barre de filtres au-dessus des produits ») (1): filter-bar
- duplicate: ReactFrame « Filtres en feuille mobile » (1): filter-sheet
- duplicate: steppers already listed (Calm UI, ReactFrame, Watermelon) (1): steps
- duplicate: quantity pickers already listed (Avara « Sélecteur de quantité », AI Canvas) (1): quantity
- duplicate: code blocks already listed (Glint, Cojeev, SmoothUI, vip/ui « Bloc de code ») (1): code-block
- quality: the browser's native date input in a field, plain next to the date pickers already listed (1): date-field
- duplicate: toolbars already listed (Watermelon, devl « Barre d'actions sous une réponse d'IA ») (1): toolbar
- duplicate: copy buttons already listed (Hairline, Glint, Dahomey) (1): copy-button
- duplicate: GooseUI « Sélecteur de langue » (1): language-switcher
- duplicate: Avara « Sommaire qui suit la lecture » (1): toc
- quality: a bare text link (inline, with an arrow), plain next to Dahomey's button link variants (1): link
- duplicate: plain column charts already listed (Evil Charts, vip/ui, Cojeev « Bar chart », Dahomey charts) (1): bar-chart
- plays a demo video hosted on themes.dev (no Dahomey stand-in) (1): video-player
- loads OpenStreetMap's embedded map (a third-party service) into the page (1): map-embed
- duplicate: article cards already listed (Calm UI blog blocks, ReactFrame content section, Knowns) (1): story-card
- quality: a kicker, a heading and a line of text, nothing a block does not already show (1): section-header
- duplicate: Knowns « Page de résultats de recherche » (1): result-list
- duplicate: announcement bars already listed (Knowns « Barre d'annonce », Glint « Announcement », Helpmarq) (1): announcement


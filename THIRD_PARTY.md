# Third-party code

Code taken from other projects is listed here with its licence. The original
licence notice is also kept in the file that contains the code.

| Project | Files | Licence |
| ------- | ----- | ------- |
| Ifa | `registry/dahomey/ui/orb/*` — ported from github.com/osessi/ifa apps/desktop/src/orb (Apache-2.0, © Sêssi) | Apache-2.0 |
| Ifa | `apps/www/app/{icon.png,apple-icon.png,favicon.ico}`, `apps/www/public/brand/ifa-96.png`, `apps/www/lib/site/og-mark.png` — the Ifa app icon, resized from github.com/osessi/ifa apps/desktop/icons-src/ifa.png (Apache-2.0, © Sêssi), used as the logo mark | Apache-2.0 |
| shadcn/ui | `registry/dahomey/ui/{button,input,textarea,label,checkbox,radio-group,switch,select}.tsx` — restyled from the shadcn/ui base-nova components (MIT, © 2023 shadcn) | MIT |
| shadcn/ui | `registry/dahomey/ui/{tabs,accordion,card,badge,avatar,table,kbd}.tsx` — adapted from shadcn/ui (base-nova style), © 2023 shadcn | MIT |
| shadcn/ui | `registry/dahomey/ui/dialog.tsx`, `tooltip.tsx` (adapted from the base-ui components) and the toast API of `toast.tsx` — github.com/shadcn-ui/ui, © 2023 shadcn | MIT |
| Outfit, Playfair Display | `apps/www/cloudflare/studio/logo/fonts/` — glyph outlines of two weights, used by the logo studio; licence texts beside them (© The Outfit Project Authors, © The Playfair Display Project Authors) | SIL OFL 1.1 |
| Anton, EB Garamond, Fira Sans, Gelasio, Inter, Inter Tight, Libertinus Serif, Montserrat, M PLUS Rounded, Noto Sans, Noto Serif Display, Onest, Overpass, Playpen Sans, Savate, Tektur, Unbounded | `apps/www/public/studio/brand/fonts/` — modified: subset, with the anchors the Fon and Yoruba tones need (`scripts/studio-brand-fonts.py`); no Reserved Font Name; each licence text beside its files | SIL OFL 1.1 |
| fontkit | npm dependency, reads and subsets the fonts of a brand guide in the browser, github.com/foliojs/fontkit | MIT |
| Hairline | `registry/dahomey/ui/isometric/engine.ts` — the projection, rounded rings, hull and crease geometry ported from github.com/lucasmarkes/hairline (src/core/iso.ts), © 2026 Lucas Marques | MIT |
| SVGL | `apps/www/public/brands/{claude,claude-code,openai-light,openai-dark,cursor-light,cursor-dark,v0-light,v0-dark,windsurf-light,windsurf-dark,copilot-light,copilot-dark,vscode,codex-light,codex-dark}.svg` — the official logos of Claude, Claude Code, OpenAI (for ChatGPT), Cursor, v0, Windsurf, GitHub Copilot, Visual Studio Code and Codex, unmodified copies of svgl.app/library/{claude-ai-icon,claude-code,openai,openai_dark,cursor_light,cursor_dark,v0_light,v0_dark,windsurf-light,windsurf-dark,copilot,copilot_dark,vscode,codex_light,codex_dark}.svg (github.com/pheralb/svgl, collection MIT © 2022 Pablo Hdez), shown as « works with » links; each logo is a trademark of its owner | Trademarks, official assets |
| Lovable | `apps/www/public/brands/lovable.svg` — the Lovable logomark, the official SVG served at lovable.dev/icon.svg, unmodified, shown as a « works with » link; trademark of Lovable | Trademark, official asset |
| Bolt | `apps/www/public/brands/bolt.svg` — the Bolt mark, the official SVG served at bolt.new/static/favicon.svg, unmodified, shown as a « works with » link; trademark of StackBlitz | Trademark, official asset |
| Magic UI | `registry/dahomey/ui/motion/{blur-fade,animated-list}.tsx` — adapted from BlurFade and AnimatedList of github.com/magicuidesign/magicui, © Magic UI | MIT |
| motion-primitives | `registry/dahomey/ui/motion/text-effect.tsx` — adapted from TextEffect of github.com/ibelick/motion-primitives, © 2024 ibelick | MIT |
| Iconimate | `registry/dahomey/ui/motion/motion-tokens.ts` — curves and springs adapted from the motion tokens of github.com/smammar100/Iconimate, © 2026 Muhammad Ammar | MIT |
| Tween UI | `registry/dahomey/ui/ui/{focus-frame-button,icon-trail-button}.tsx` — adapted from github.com/StaticMania/tween-ui; `slant-morph-button.tsx` and `loader-line-fold.tsx` follow its Slant Morph Button and Loader Line Fold, rewritten on motion without GSAP. © 2026 StaticMania | MIT |
| ticket-stub-footer (21st.dev) | `registry/dahomey/ui/blocks/ticket-footer.tsx` and the helpers `chamfer`, `typeFrame`, `scramble`, `formatCount` of `registry/dahomey/ui/ui/dga.ts` — adapted from « ticket-stub-footer » by @kedhareswer on 21st.dev, © kedhareswer | MIT |
| input-otp | `registry/dahomey/ui/app/otp-input.tsx` — the technique of one transparent input laid over the code cells (paste, SMS autofill, one field for screen readers) follows github.com/guilhermerodz/input-otp and the shadcn/ui input-otp examples; the component itself is written anew without the dependency. © 2023 Guilherme Rodz, © 2023 shadcn | MIT |
| input-otp | `registry/dahomey/ui/connexion/code-input.tsx` — the same technique of one transparent input laid over the code cells (paste, one-time-code autofill, one field for screen readers) follows github.com/guilhermerodz/input-otp; the component is written anew without the dependency. © 2023 Guilherme Rodz | MIT |
| Google, GitHub | `registry/dahomey/ui/connexion/oauth-buttons.tsx` — Google's four-colour « G » and the GitHub mark, drawn as inline SVG in the providers' own colours, used only to name the provider on « Continue with » buttons; trademarks of Google LLC and GitHub, Inc. | Trademarks, official marks |
| react-credit-cards | `registry/dahomey/ui/work/payment-card.tsx` — the behaviour of the card preview (issuer read from the first digits, focus-driven flip to the back for the security code, placeholder dots) follows github.com/amarofashion/react-credit-cards; the component is written anew without the dependency. © 2016 Amaro | MIT |
| Probo | `registry/dahomey/ui/editor/rich-editor.tsx` — the block set and menu structure (slash commands at the start of a block, a bubble over a selection, a toolbar for the table under the caret) follow the RichEditor of github.com/getprobo/probo (packages/ui/src/RichEditor); the code is written anew on Tiptap's free extensions. © 2025 Probo Inc | MIT |
| Presenton | `registry/dahomey/ui/editor/{slide-layouts,slide-editor,presentation-mode}.tsx` — layouts as « id + zod schema with .meta + defaults + component », the editor structure and the presentation keys follow github.com/presenton/presenton (servers/nextjs); modified: rewritten, see each file's header. © Presenton | Apache-2.0 |

| Probo | `registry/dahomey/ui/compliance/*` — the data model of `control-list`, `soa-table` and `trust-center` (framework → controls → measures and their states; the statement of applicability's applicability, justification, maturity levels and four reasons for inclusion; the compliance portal's frameworks, commitments, documents by access level, subprocessors and updates) follows the console and compliance portal of github.com/getprobo/probo (`apps/console/src/pages/organizations/{frameworks,statements-of-applicability}`, `apps/compliance-portal/src`); the components are written anew for Dahomey, without Relay or GraphQL. © 2025 Probo Inc, notice in « Graphiques » below | MIT |

## Hairline (MIT)

The isometric engine (`registry/dahomey/ui/isometric/engine.ts`) ports the projection and ring geometry of
https://github.com/lucasmarkes/hairline (`src/core/iso.ts`). The full notice is also at the top of that file.

```
MIT License

Copyright (c) 2026 Lucas Marques

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Icon sets

The icon library (`/icons`, `@dahomey/icon-<set>-<name>`) is generated at build time by
`scripts/icons/build.mjs` from these sets, installed from npm as devDependencies (the
Iconify JSON packages, plus `@tabler/icons`, `lucide-static` and `@phosphor-icons/core`
for their categories and tags). The drawings are normalised to a 24×24 grid; nothing
generated is committed. Each set's licence text is served from
`apps/www/public/licenses/icons/<set>.txt`, and every copied SVG, React component or
installed icon file carries the set's name, licence and copyright.

| Set | Version (npm package) | Licence | Copyright | Source |
| --- | --- | --- | --- | --- |
| Keyline Icons | `@iconify-json/keyline-icons@1.2.27` | MIT | © 2026 Keyline Icons | https://github.com/keyline-icons/keyline-icons |
| Lucide | `@iconify-json/lucide@1.2.163` | ISC | © 2026 Lucide Icons and Contributors (includes Feather, MIT, © 2013-present Cole Bemis) | https://github.com/lucide-icons/lucide |
| Tabler Icons | 3.55.0 (`@iconify-json/tabler@1.2.49`) | MIT | © 2020-2026 Paweł Kuna | https://github.com/tabler/tabler-icons |
| Phosphor Icons | 2.1.1 (`@iconify-json/ph@1.2.2`) | MIT | © 2023 Phosphor Icons | https://github.com/phosphor-icons/core |
| Iconoir | 7.12.1 (`@iconify-json/iconoir@1.2.12`) | MIT | © 2021 Luca Burgio | https://github.com/iconoir-icons/iconoir |
| Heroicons | 2.2.0 (`@iconify-json/heroicons@1.2.3`) | MIT | © Tailwind Labs, Inc. | https://github.com/tailwindlabs/heroicons |
| Myna UI Icons | `@iconify-json/mynaui@1.2.20` | MIT | © Praveen Juge | https://github.com/praveenjuge/mynaui-icons |
| Hugeicons (free set) | `@iconify-json/hugeicons@1.2.36` | MIT | © 2025 Hugeicons | https://github.com/hugeicons/hugeicons |

Left out on purpose: brand logos (trademarks of their owners, whatever the set's licence),
and Remix Icon, whose current licence (Remix Icon License v1.0, 2026) forbids redistributing
the icons as an icon library. The demo of the `icon` item
(`registry/dahomey/examples/icon-demo.tsx`) embeds four Lucide icons (ISC).

## Brand logos (/logos)

Generated at build time by `scripts/logos/build.mjs` into `apps/www/public/logos/data` (not committed), and served one
by one as `logo-<slug>` registry items. Every logo is a trademark of its owner: the site and each installed file say so,
and give the logo's source file and, when the source lists it, the brand's guidelines.

| Source | Pinned to | Licence | What is used |
| ------ | --------- | ------- | ------------ |
| [SVGL](https://github.com/pheralb/svgl), © 2022 Pablo Hdez | commit `6c10b9ecc11b3f088d2f2af76f51e35e8e68b02d` | MIT (collection and code), logos: trademarks of their owners | every logo of `src/data/svgs.ts` (read as data, never run), with its categories, light/dark and wordmark files from `static/library`; licence text at `apps/www/public/licenses/logos/svgl.txt` |
| [Logoforge](https://github.com/terravidhal/logoforge), © 2026 Vidhal Elame | commit `9234ee7ef782e8ee298601dd14075ed770337652` | MIT (tooling and data); files used: CC0-1.0 (from Simple Icons and gilbarbara/logos) or public domain, per file | only brands SVGL lacks, and only the files Logoforge itself marks CC0-1.0 or public-domain; its files marked « trademark » (taken from brand sites without a licence) are never used; licence text at `apps/www/public/licenses/logos/logoforge.txt` |
| [Simple Icons](https://github.com/simple-icons/simple-icons), Simple Icons Collaborators | release 16.39.0, commit `bc45c48635e9d453cae891be6f68c1cd665a383b` | CC0-1.0 (data and icons, `LICENSE.md`); a few icons carry a licence of their own; logos: trademarks of their owners | tools and integrations neither SVGL nor Logoforge has (software, developer tools, SaaS and web services, platforms, payment, communication, cloud and AI services; consumer brands and brands unfit for a design library left out, see `scripts/logos/simple-icons-curation.mjs`), sorted into the collection's categories, each in its official colour from `data/simple-icons.json` (read as JSON), drawn from the icon's single path; icons whose own licence is share-alike, non-commercial, no-derivatives, GPL family, MPL or « custom » are left out; licence text at `apps/www/public/licenses/logos/simple-icons.txt` |

## Flags (/drapeaux)

Generated at build time by `scripts/flags/build.mjs` into `apps/www/public/flags/data` (not committed), and served one
by one as `flag-<code>` registry items; each installed file names the source and licence of each of its drawings.

| Source | Version | Licence | What is used |
| ------ | ------- | ------- | ------------ |
| [flag-icons](https://github.com/lipis/flag-icons), © 2013 Panayiotis Lipiridis | npm 7.6.0 | MIT | the 4:3 and 1:1 drawings of every ISO 3166-1 country and of its regions and organisations; licence text at `apps/www/public/licenses/flags/flag-icons.txt` |
| [circle-flags](https://github.com/HatScripts/circle-flags), © 2026 HatScripts | npm 2.8.3 | MIT | the circular drawings, and the regions, peoples and historical flags only it draws; licence text at `apps/www/public/licenses/flags/circle-flags.txt` |
| [Wikimedia Commons](https://commons.wikimedia.org) | per file, pinned by SHA-1 in `scripts/flags/commons.json` | public domain, checked per file by `scripts/flags/sync.mjs` (anything else is refused) | US, Canadian, Australian and German states and provinces, international organisations, pride and community flags, the ICS maritime signal flags; the file, page and author of each are kept in the data, on the site and in the installed file |
| [UN M49](https://unstats.un.org/unsd/methodology/m49/overview/) (UN Statistics Division) | `scripts/flags/m49.json` | facts: ISO alpha-3 and numeric codes, continents and regions, in English and French | codes and regions of the ISO countries |

The rainbow and Pan-African flags (plain stripes) are drawn for Dahomey Design (MIT).

### flag-icons (MIT)

```
The MIT License (MIT)

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### circle-flags, SVGL, Logoforge (MIT)

The same MIT terms, with « Copyright (c) 2026 HatScripts », « Copyright (c) 2022 Pablo Hdez » and « Copyright (c) 2026
Vidhal Elame ». The full texts are served at `/licenses/flags/circle-flags.txt`, `/licenses/logos/svgl.txt` and
`/licenses/logos/logoforge.txt`.

## Animations (/animations)

Three motion items adapt MIT code; each file keeps its notice at the top. The rest of the animations library is
original Dahomey code built on Motion (`motion`, MIT, © Framer B.V., installed from npm as a dependency).

| Item | Source | Copyright |
| --- | --- | --- |
| `blur-fade`, `animated-list` | https://github.com/magicuidesign/magicui | Copyright (c) Magic UI |
| `text-effect` | https://github.com/ibelick/motion-primitives | Copyright (c) 2024 ibelick |
| `motion-tokens` | https://github.com/smammar100/Iconimate | Copyright (c) 2026 Muhammad Ammar (smammar100) |

All three are under the MIT terms reproduced in the Hairline section above, with their own copyright line.

## Tween UI (MIT)

The focus frame and icon trail buttons are adapted from https://github.com/StaticMania/tween-ui; the slant
morph button and the line fold loader follow its behaviour, rewritten on motion. Each file carries a notice.

```
MIT License

Copyright (c) 2026 StaticMania

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## ticket-stub-footer, 21st.dev (MIT)

`ticket-footer` and the helpers of `dga.ts` are adapted from « ticket-stub-footer » by @kedhareswer, published
on https://21st.dev under the MIT licence. Each file carries the notice.

```
MIT License

Copyright (c) kedhareswer

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Signature et émargement (/signature)

The signature family (`registry/dahomey/ui/sign/*`) is original Dahomey code. No code from Documenso (AGPL-3.0)
was used: only its behaviour was studied. The button-to-dialog morph was written from scratch. The family relies on these npm packages, installed as
dependencies and not copied into the repository:

| Package | Use | Licence |
| --- | --- | --- |
| perfect-freehand (© Steve Ruiz) | pressure-like strokes of the signature pad | MIT |
| pdfjs-dist (© Mozilla) | PDF rendering in the viewer | Apache-2.0 |
| pdf-lib (© Andrew Dillon) | stamping fields into the PDF, attendance PDF, sample document | MIT |
| qrcode (© Ryan Day) | QR code encoding of the QR card | MIT |

The handwriting fonts of the « Taper » tab on the site — Mrs Saint Delafield (© Sudtipos), Allura (© TypeSETit)
and Caveat (© The Caveat Project Authors) — are under the SIL Open Font License 1.1 and are served by `next/font`
from Google Fonts; they are not part of the registry items.

## Graphiques (/graphiques)

`risk-matrix` adapts Probo's risk chart (`packages/ui/src/Molecules/Risks/RisksChart.tsx`, `constants.ts` and the
risk helpers of `packages/helpers/src/risk.ts`): cell placement, the severity bands scaled to the matrix size, the
inherent / residual / net views and the cell selection. The file keeps Probo's notice at the top. Probo's risk data
(`risks.json`, CC BY-SA 4.0) is not used. Source: https://github.com/getprobo/probo

```
MIT License

Copyright (c) 2025 Probo Inc <hello@probo.com>.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The charts are drawn with d3 modules installed from npm as dependencies: `d3-scale` and `d3-shape` (ISC, © Mike
Bostock) and, for `sankey`, `d3-sankey` (BSD-3-Clause, © Mike Bostock). The rest of the charts is original Dahomey
code.

## Sons (/sons)

The sounds imported through soundcn are by **Kenney** (https://kenney.nl; for SoundKit, see « SoundKit » below), dedicated to the public domain under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Credit is not required; it is given here, on the page
and in every installed sound file, with thanks. Only these Kenney packs are taken, each checked for its licence
(the `License.txt` the pack ships, or its page on kenney.nl):

| Pack | Page | Licence evidence |
| --- | --- | --- |
| Casino Audio | https://kenney.nl/assets/casino-audio | kenney.nl: CC0 |
| Digital Audio | https://kenney.nl/assets/digital-audio | License.txt in the pack, kenney.nl: CC0 |
| Impact Sounds | https://kenney.nl/assets/impact-sounds | kenney.nl: CC0 |
| Interface Sounds | https://kenney.nl/assets/interface-sounds | License.txt in the pack, kenney.nl: CC0 |
| Music Jingles | https://kenney.nl/assets/music-jingles | kenney.nl: CC0 |
| RPG Audio | https://kenney.nl/assets/rpg-audio | kenney.nl: CC0 |
| Sci-fi Sounds | https://kenney.nl/assets/sci-fi-sounds | kenney.nl: CC0 |
| Voiceover Pack | https://kenney.nl/assets/voiceover-pack | kenney.nl: CC0 |
| Voiceover Pack: Fighter | https://kenney.nl/assets/voiceover-pack-fighter | License.txt in the pack, kenney.nl: CC0 |

The MP3 encodings, names, descriptions and keywords come from **soundcn** (https://github.com/kapishdima/soundcn,
pinned in `scripts/sounds/build.mjs`), and the sound engine and `useSound` call shape are based on its code. The
World of Warcraft collection of soundcn (property of Blizzard Entertainment, Inc., not free) is excluded by
`scripts/sounds/build.mjs` and never imported; a test checks it stays out. The decoder used at build time to draw the
waveforms is mpg123-decoder (© Ethan Halsall, MIT), a development dependency that is not shipped.

```
MIT License

Copyright (c) 2026 KapishDima

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

<!-- import-registry:atomloader -->
## AtomLoader

- Source: https://atomloader.roothq.tech (https://github.com/HimanshuTamoli24/loader, commit ab59c3f).
- Licence: MIT, as stated in the project README (« MIT © Himanshu Tamoli ») and in the site's metadata. The repository has no LICENSE file.
- Used in: `registry/dahomey/atomloader/` (the loaders and their stylesheet), installed into `components/dahomey/atomloader/`.
- Changes: Dahomey paths and colour tokens, the loader stylesheet shipped with each item, the bloom glow removed.

MIT License. Copyright (c) Himanshu Tamoli. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:hairline -->
## Hairline UI

- Source: https://hairlineui.com/ui (public shadcn registry https://hairlineui.com/r).
- Licence: MIT. https://hairlineui.com/license §6: « The components in the component library and the free blocks, including everything served from our public shadcn registry at hairlineui.com/r, are open source under the MIT License. »
- Used in: `registry/dahomey/hairline/`, installed into `components/dahomey/hairline/`. Only the free components and the 13 free blocks. No Pro block, template or /r/pro file.
- Changes: Dahomey paths and colour tokens, imports between files made relative.

MIT License. Copyright (c) 2026 Hairline UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Mascottes (/mascottes)

The mascot engine (`registry/dahomey/ui/mascot/*`) builds on the free starter of Hairline Mascots
(`@hairline/mascot`, https://hairlineui.com/mascots), published under the MIT License: Munch the cat, its Plush Fur
material and its six moods. Taken from it, with its notice kept at the top of each file: the 3D noise volume
(`noise.ts`), the ray march, SDF primitives, 2D face shapes, body deformation, fur shells and floor shadow (`shader.ts`),
the spring, blink, petting, poke and fling physics (`motion.ts`) and Munch's shape (`characters/munch.ts`).
Original Dahomey work on top of it: the shared single-context stage, the character format, the ten other characters
(Kpo, Tumi, Hulo, Roux, Plouf, Lenti, Pango, Kaméo, Bip, Ifè), the terracotta clay, glazed ceramic and matte felt
materials, the four new moods (sleepy, surprised, sad, waving) and the mood signs. Nothing from the commercial
Hairline pack (`@hairline-pro/mascots`: its other characters, Clay and Jelly materials or shaders) was used or seen.

```
MIT License

Copyright (c) Hairline UI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
## Cartes (/cartes)

Every map of the collection is built from **Natural Earth** v5.1.2 (https://www.naturalearthdata.com), which is in the
public domain: « All versions of Natural Earth raster + vector map data found on this website are in the public
domain » (https://www.naturalearthdata.com/about/terms-of-use/). Credit is not required; it is given anyway, on the
site and in every map module. Made with Natural Earth. Free vector and raster map data @ naturalearthdata.com.

- Files used: `ne_50m_admin_0_countries` (world, continents), `ne_10m_admin_1_states_provinces` (countries and their
  subdivisions, West Africa), `ne_10m_populated_places` (cities), downloaded at the v5.1.2 tag of
  github.com/nvkelso/natural-earth-vector and checked by SHA-1 (`apps/www/scripts/maps-build.mjs`).
- Generated, not committed: `apps/www/public/maps/data/**`. Committed because the site's demos import them:
  `registry/dahomey/ui/maps/data/{bj,west-africa,world}.ts` (simplified TopoJSON, public domain data).
- No OpenStreetMap data (ODbL) is used. No code or data from shadcnmaps (no licence; map data of undocumented,
  commercial origin) is used: the map components are original Dahomey code.

The map components (`registry/dahomey/ui/maps/*`) rely on these npm packages, installed as dependencies and
not copied into the repository:

| Package | Use | Licence |
| --- | --- | --- |
| d3-geo (© Mike Bostock) | projections (Equal Earth, Mercator, orthographic), paths, fitting | ISC |
| topojson-client (© Michael Bostock) | decoding regions, borders and outlines | ISC |
| topojson-server (© Michael Bostock), build only | turning the GeoJSON into TopoJSON | ISC |
| topojson-simplify (© Michael Bostock), build only | Visvalingam simplification on the sphere | ISC |

mapshaper was not used: it is under MPL-2.0.

<!-- import-registry:helpmarq -->
## Helpmarq (ns-ui)

- Source: https://design.helpmarq.com (registry https://design.helpmarq.com/r, repository https://github.com/nikolas-sapa/ns-ui, demos at commit 35f9ddf).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Nikolas Sapalidis »).
- Used in: `registry/dahomey/helpmarq/`, installed into `components/dahomey/helpmarq/`; the demos in `components/imported/demos/helpmarq/` (site previews only).
- Changes: Dahomey paths and colour tokens (the ns-* variables map onto --primary, --muted-foreground, the surfaces).

MIT License. Copyright (c) 2026 Nikolas Sapalidis. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:glint -->
## Glint UI

- Source: https://glintui.vercel.app/components (repository https://github.com/gabbygab18/glint-ui, commit 10dc2f1).
- Licence: MIT. « All code here is original and MIT licensed, except components marked with a credit, which keep their original license. » Every component with a `credit` in its meta.ts is left out.
- Used in: `registry/dahomey/glint/`, installed into `components/dahomey/glint/`; demos in `components/imported/demos/glint/` (site previews only).
- Changes: Dahomey paths and colour tokens.

MIT License. Copyright (c) 2026 gabbygab18. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:uilayouts -->
## UI Layouts

- Source: https://www.ui-layouts.com (registry https://www.ui-layouts.com/r, repository https://github.com/ui-layouts/uilayouts).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2024 UI LAYOUT »). The Pro blocks are not in the public registry and are not used. Components credited to another library and the site's own pictures are left out.
- Used in: `registry/dahomey/uilayouts/`, installed into `components/dahomey/uilayouts/`; previews in `components/imported/demos/uilayouts/` (site previews only).
- Changes: Dahomey paths and colour tokens.

MIT License. Copyright (c) 2024 UI LAYOUT. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- demo-media:renders -->
## Demo pictures from Dahomey renders (`public/demo-media/render-*.webp`)

Pictures that imported demos show in place of stock photos. Each one is Dahomey's own work (Créé par Sêssi Olivier KAKPO), no third-party licence: a render from the site composed on a Dahomey surface colour, 1200×800 WebP.

- `render-bell.webp`: from `public/3d/bell@2x.png`.
- `render-bot-android.webp`: from `public/bots3d/android.png`.
- `render-bot-blob.webp`: from `public/bots3d/blob.png`.
- `render-bot-capsule.webp`: from `public/bots3d/capsule.png`.
- `render-bot-cube.webp`: from `public/bots3d/cube.png`.
- `render-bot-drone.webp`: from `public/bots3d/drone.png`.
- `render-bot-kinetic.webp`: from `public/bots3d/kinetic.png`.
- `render-bot-monitor.webp`: from `public/bots3d/monitor.png`.
- `render-bot-orb.webp`: from `public/bots3d/orb.png`.
- `render-bulb.webp`: from `public/3d/bulb@2x.png`.
- `render-calabash.webp`: from `public/3d/calabash@2x.png`.
- `render-camera.webp`: from `public/3d/camera@2x.png`.
- `render-controller.webp`: from `public/3d/controller@2x.png`.
- `render-cowrie.webp`: from `public/3d/cowrie@2x.png`.
- `render-cup.webp`: from `public/3d/cup@2x.png`.
- `render-djembe.webp`: from `public/3d/djembe@2x.png`.
- `render-envelope.webp`: from `public/3d/envelope@2x.png`.
- `render-fa-sign.webp`: from `public/3d/fa-sign@2x.png`.
- `render-gift.webp`: from `public/3d/gift@2x.png`.
- `render-headphones.webp`: from `public/3d/headphones@2x.png`.
- `render-hut.webp`: from `public/3d/hut@2x.png`.
- `render-jar.webp`: from `public/3d/jar@2x.png`.
- `render-kora.webp`: from `public/3d/kora@2x.png`.
- `render-laptop.webp`: from `public/3d/laptop@2x.png`.
- `render-magnifier.webp`: from `public/3d/magnifier@2x.png`.
- `render-mask.webp`: from `public/3d/mask@2x.png`.
- `render-microphone.webp`: from `public/3d/microphone@2x.png`.
- `render-mouse.webp`: from `public/3d/mouse@2x.png`.
- `render-orb.webp`: from `public/3d/orb@2x.png`.
- `render-padlock.webp`: from `public/3d/padlock@2x.png`.
- `render-plant.webp`: from `public/3d/plant@2x.png`.
- `render-rocket.webp`: from `public/3d/rocket@2x.png`.
- `render-rosette.webp`: from `public/3d/rosette@2x.png`.
- `render-smartphone.webp`: from `public/3d/smartphone@2x.png`.
- `render-speaker.webp`: from `public/3d/speaker@2x.png`.
- `render-stool.webp`: from `public/3d/stool@2x.png`.
- `render-trophy.webp`: from `public/3d/trophy@2x.png`.
- `render-watch.webp`: from `public/3d/watch@2x.png`.

<!-- import-registry:spaceui -->
## Space UI avatars

- Source: https://www.spaceui.one/tools/avatars (repositories https://github.com/usespaceui/avatars at 3dbf510 and https://github.com/usespaceui/squishmoji at 23b55e6).
- Licence: MIT, LICENSE files of both repositories (« MIT License  Copyright (c) 2026 Space UI »). Only these two free, MIT libraries; no Space UI Pro component.
- Used in: `registry/dahomey/spaceui/`, installed into `components/dahomey/spaceui/`.
- Changes: Dahomey paths; squishmoji renamed « moelleux » in names, files and exports.

MIT License. Copyright (c) 2026 Space UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:kindui -->
## Kind UI charts

- Source: https://kindui.dev/docs/charts (registry https://kindui.dev/r, repository https://github.com/kind-ui/charts).
- Licence: MIT (« Created by Bhavesh Chowdhury. Free to use under the MIT license. », LICENSE in the repository). npm `@kind-ui/charts`: MIT.
- Used in: `registry/dahomey/kindui/`, installed into `components/dahomey/kindui/`. The charts depend on the npm package `@kind-ui/charts` (with `recharts` and `motion`), installed by `shadcn add`; its source is not copied.
- Changes: Dahomey paths; series colours mapped to Dahomey tokens.

MIT License. Copyright (c) 2026 Bhavesh Chowdhury. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Voix de démonstration (public/demo-media/voice/)

Ten short clips generated with ElevenLabs (model Eleven v4 Turbo) from the account of the project owner, with stock library voices (no cloned voice of a real person). Used only in the site's demos.

## Images et vidéo de démonstration (public/demo-media/)

Used only in the site's demos (previews of imported components), never shipped with a registry item.

- `objets/`, `produits/`, `avatars/`: renders of Dahomey's own 3D objects (`public/3d`) and 3D bots (`public/bots3d`), exported to WebP; `produits/` places each object on a flat backdrop. Dahomey Design's own work, same licence as the project.
- `photos/`: photographs from Wikimedia Commons, each released under CC0 1.0 (public domain dedication) by its author, as stated on its file page. Resized to 1,280 px and converted to WebP. `ganvie-pirogue-brut.webp` and `ganvie-pirogue-retouche.webp` are two treatments of the same photograph (flattened, and colour-graded) made for the before/after demo. `ouidah-boutique.webp` is a crop.
- `video/ganvie.mp4` and `video/ganvie-poster.webp`: made for Dahomey Design from three of the CC0 photographs below (slow pan and zoom, cross-fades); `video/ganvie.vtt`: captions written for it.
- Sounds in the demos come from the site's Kenney collection (`/sons`, CC0, see « soundcn » above); voices from `voice/` above.

| file | source | author | licence |
| --- | --- | --- | --- |
| `photos/ganvie-maison.webp` | [GANVIÉ LA BELLE CITÉ LACUSTRE 07.jpg](https://commons.wikimedia.org/wiki/File:GANVI%C3%89_LA_BELLE_CIT%C3%89_LACUSTRE_07.jpg) | Fermi12 | CC0 |
| `photos/ganvie-pirogue.webp` | [GANVIÉ LA BELLE CITÉ LACUSTRE 12.jpg](https://commons.wikimedia.org/wiki/File:GANVI%C3%89_LA_BELLE_CIT%C3%89_LACUSTRE_12.jpg) | Fermi12 | CC0 |
| `photos/ganvie-lac.webp` | [GANVIÉ LA BELLE CITÉ LACUSTRE 36.jpg](https://commons.wikimedia.org/wiki/File:GANVI%C3%89_LA_BELLE_CIT%C3%89_LACUSTRE_36.jpg) | Fermi12 | CC0 |
| `photos/ganvie-restaurant.webp` | [Restaurant à Ganvié.jpg](https://commons.wikimedia.org/wiki/File:Restaurant_%C3%A0_Ganvi%C3%A9.jpg) | MathieuC26 | CC0 |
| `photos/ganvie-mangrove.webp` | [Mangrove à Ganvié.jpg](https://commons.wikimedia.org/wiki/File:Mangrove_%C3%A0_Ganvi%C3%A9.jpg) | MathieuC26 | CC0 |
| `photos/ouidah-fresque.webp` | [Fresque murale à Ouidah.jpg](https://commons.wikimedia.org/wiki/File:Fresque_murale_%C3%A0_Ouidah.jpg) | Jack Djossou | CC0 |
| `photos/ouidah-tata.webp` | [Tata a la Plage de Ouidah.jpg](https://commons.wikimedia.org/wiki/File:Tata_a_la_Plage_de_Ouidah.jpg) | Borisghost | CC0 |
| `photos/ouidah-boutique.webp` | [Espace café et boutique du Musée d'art contemporain de Ouidah 1.jpg](https://commons.wikimedia.org/wiki/File:Espace_caf%C3%A9_et_boutique_du_Mus%C3%A9e_d%27art_contemporain_de_Ouidah_1.jpg) | SabrinaMacGrg | CC0 |
| `photos/cotonou-plage.webp` | [Sable et vague à Cotonou.jpg](https://commons.wikimedia.org/wiki/File:Sable_et_vague_%C3%A0_Cotonou.jpg) | MathieuC26 | CC0 |
| `photos/cotonou-fleurs.webp` | [Fleur Cotonou 01.jpg](https://commons.wikimedia.org/wiki/File:Fleur_Cotonou_01.jpg) | Armandesso | CC0 |
| `photos/abomey-bougainvillier.webp` | [Un ensemble de plante verte à Abomey Calavi au Bénin.jpg](https://commons.wikimedia.org/wiki/File:Un_ensemble_de_plante_verte_%C3%A0_Abomey_Calavi_au_B%C3%A9nin.jpg) | Adèlekiema | CC0 |
| `photos/pervenche.webp` | [Pervenche tropicale.jpg](https://commons.wikimedia.org/wiki/File:Pervenche_tropicale.jpg) | Chado07 | CC0 |
| `photos/kente-tafi.webp` | [Colourful patterns of Kente from Tafi, Volta region.jpg](https://commons.wikimedia.org/wiki/File:Colourful_patterns_of_Kente_from_Tafi,_Volta_region.jpg) | Warmglow | CC0 |
| `photos/kente-variete.webp` | [Variety Kente from Tafi, Volta region.jpg](https://commons.wikimedia.org/wiki/File:Variety_Kente_from_Tafi,_Volta_region.jpg) | Warmglow | CC0 |
| `photos/kente-palmier.webp` | [Kente, Palm tree design, Tafi, Volta region.jpg](https://commons.wikimedia.org/wiki/File:Kente,_Palm_tree_design,_Tafi,_Volta_region.jpg) | Warmglow | CC0 |
| `photos/kente-metier.webp` | [Traditional kente weaving.jpg](https://commons.wikimedia.org/wiki/File:Traditional_kente_weaving.jpg) | Warmglow | CC0 |
| `photos/kente-motifs.webp` | [Kente cloth gh.jpg](https://commons.wikimedia.org/wiki/File:Kente_cloth_gh.jpg) | Jemmies02 | CC0 |
| `photos/kente-bandes.webp` | [Kente patterns, Tafi, Volta region.jpg](https://commons.wikimedia.org/wiki/File:Kente_patterns,_Tafi,_Volta_region.jpg) | Warmglow | CC0 |

## Cojeev shape studio (Studio de formes)

- Source: https://cojeev.com/ui/docs/shape (https://github.com/luv-jeri/cojeev-ui, commit 81f1bc0, `registry/cojeev/lib/signature-shapes.ts` and `registry/cojeev/ui/shape-artwork.tsx`).
- Licence: MIT, LICENCE of the repository (« MIT License  Copyright (c) 2026 Sanjay Kumar »).
- Used in: `registry/dahomey/ui/shape-art/` (installed into `components/dahomey/shape-art/`) and the « Studio de formes » page (`/studio/formes`).
- Taken: the contour builder (96-point closed spline) and the twelve signature silhouettes (daisy, petal, aster, sunburst, clover, cloud, pebble, tall pebble, ribbon, scallop, cushion, seed), and the layer model (face, cast shadow, rear outline). Rewritten: theme tokens instead of fixed colours, breathing by point interpolation without a dependency, input validation. The geometric, Dahomey and Fa silhouettes are Dahomey Design's own.

MIT License. Copyright (c) 2026 Sanjay Kumar. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## wasm-media-encoders and LAME (MP3 export of the sound studio)

- Source: https://github.com/arseneyr/wasm-media-encoders (version 0.7.0), which compiles LAME 3.100 (http://lame.sourceforge.net) to WebAssembly.
- Licences: the wrapper is MIT (Copyright (c) 2020-2024 arseneyr); LAME is under the GNU Library General Public License, version 2 or later.
- Used in: `apps/www/public/studio/sound/mp3/`, unmodified and as separate files, loaded only when an MP3 is asked for. Both licence texts and the address of the source are in `LICENSE.txt` beside them. Not part of the registry.

<!-- import-registry:cojeev -->
## Cojeev UI

- Source: https://cojeev.com/ui (registry https://cojeev.com/ui/r, repository https://github.com/luv-jeri/cojeev-ui, demos at commit 81f1bc0).
- Licence: MIT, LICENCE file of the repository (« MIT License  Copyright (c) 2026 Sanjay Kumar »). The notices the library ships (NOTICES.txt: MIT, and the Lucide ISC and Feather MIT notices of the icon geometry) are installed with `cojeev-core`.
- Used in: `registry/dahomey/cojeev/`, installed into `components/dahomey/cojeev/`; the demos in `components/imported/demos/cojeev/` (site previews only).
- Changes: Dahomey paths; the colour tokens bridged onto Dahomey's (`styles/tokens.css`); `data-mode` read as Dahomey's `data-theme`; the shadcn names `--chart-*`, `--sidebar*` and `--font-mono` renamed `--v-*`; the global resets of base.css removed; each component imports its stylesheets. The 1,703 icons and the design handoff folder (`reference/`) are not imported.
- Fonts: Cojeev bundles DM Sans and Bricolage Grotesque (SIL Open Font License 1.1, « Copyright 2014 The DM Sans Project Authors », « Copyright 2022 The Bricolage Grotesque Project Authors »). Dahomey does not ship them: the components use Geist. The notices are kept here as the library asks.
- Icons: the icon geometry Cojeev derives from Lucide (ISC License, Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022) and Feather (MIT License, Copyright (c) 2013-2023 Cole Bemis) keeps those notices in `lib/icon-data.ts`, `lib/lucide-icon-data.ts` and NOTICES.txt.

MIT License. Copyright (c) 2026 Sanjay Kumar. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Photographies de démonstration (public/demo-media/benin/)

Images of Benin from Wikimedia Commons, each dedicated to the public domain under CC0 1.0 (licence checked on its file page). Resized to 1200 px. Used only in the site's demos.

- `leopard.jpg`: « Benin Leopard », akhenatenator, https://commons.wikimedia.org/wiki/File:Benin_Leopard.jpg (CC0).
- `vodoun-ouidah.jpg`: « Célébration fête du Vodoun à Ouidah », Jack Djossou, https://commons.wikimedia.org/wiki/File:C%C3%A9l%C3%A9bration_f%C3%AAte_du_Vodoun_%C3%A0_Ouidah.jpg (CC0).
- `tete-royale.jpg`: « Head », Cleveland Museum of Art 1938.6, https://commons.wikimedia.org/wiki/File:Clevelandart_1938.6.jpg (CC0).
- `fort-ouidah.jpg`: « Fort Portugais - Musée de Ouidah », Bencas1, https://commons.wikimedia.org/wiki/File:Fort_Portugais_-_Mus%C3%A9e_de_Ouidah.jpg (CC0).
- `masque.jpg`: « Mask, Yoruba peoples, Benin (Dahomey), collected 1966, wood - Hood Museum of Art », Daderot, https://commons.wikimedia.org/wiki/File:Mask,_Yoruba_peoples,_Benin_(Dahomey),_collected_1966,_wood_-_Hood_Museum_of_Art_-_DSC09176.JPG (CC0).
- `mosquee-ouidah.jpg`: « Mosquée à Ouidah », Mroladipo04, https://commons.wikimedia.org/wiki/File:Mosqu%C3%A9e_%C3%A0_Ouidah.jpg (CC0).
- `place-maro.jpg`: « Place Maro, Ouidah », Esso 6260, https://commons.wikimedia.org/wiki/File:Place_Maro,_Ouidah.jpg (CC0).
- `vendeur-ouidah.jpg`: « Un vendeur de souvenir à ouidah », Arthur-legrand-gomez, https://commons.wikimedia.org/wiki/File:Un_vendeur_de_souvenir_%C3%A0_ouidah.jpg (CC0).
- `cite-ouidah.jpg`: « Cite de ouidah », Marinos2.0, https://commons.wikimedia.org/wiki/File:Cite_de_ouidah.jpg (CC0).

<!-- import-registry:evilcharts -->
## EvilCharts

- Source: https://evilcharts.com (registry https://evilcharts.com/r, repository https://github.com/legions-developer/evilcharts).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Gurbinder »).
- Used in: `registry/dahomey/evilcharts/`, installed into `components/dahomey/evilcharts/`; previews in `components/imported/demos/evilcharts/` (site previews only).
- Peer libraries the items install: Recharts (MIT) and Apache ECharts (Apache-2.0).
- Changes: Dahomey paths and colour tokens (series colours map onto --primary, --brand-2, --brand-3).

MIT License. Copyright (c) 2026 Gurbinder. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:watermelon -->
## Watermelon UI

- Source: https://ui.watermelon.sh (registry https://ui.watermelon.sh/r, repositories https://github.com/WatermelonCorp/watermellon-registry at commit 86052b8 and https://github.com/WatermelonCorp/watermelon-platform at commit f811fd4, for the demos and credits).
- Licence: MIT, LICENSE files of both repositories (« MIT License  Copyright (c) 2025-present Watermelon Contributors » for the registry, « MIT License  Copyright (c) 2026 Watermelon Platform Contributors » for the platform and its demos).
- Left out: components the docs credit to another component library (SkiperUI, Aceternity UI, Material UI, AlignUI Pro), items built on Animate UI's or Origin UI's code, Watermelon's own brand, logo and pictures (assets.watermelon.sh), stock videos. Components inspired by designers (nitishkmrk, Maxim Kuznetsov) are Watermelon's own code and stay.
- Used in: `registry/dahomey/watermelon/`, installed into `components/dahomey/watermelon/`; demos in `components/imported/demos/watermelon/` (site previews only).
- Changes: Dahomey paths and colour tokens; the variants use Dahomey's own primitives (Base UI), radii 6/8/12, no drop shadows and the rosette for a check; third-party icons swapped for lucide-react equivalents; `framer-motion` imports read `motion/react`, `react-use-measure` and `sonner` are replaced by Dahomey code; the theme-ready `-base` flavour of each animated component is imported under its plain name. The shadcn/ui primitives shipped with some items (alert, native-select, pagination, breadcrumb, skeleton, spinner, empty) keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).

MIT License. Copyright (c) 2025-present Watermelon Contributors. Copyright (c) 2026 Watermelon Platform Contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Simple Icons (/logos, « Outils et intégrations »)

- Source: https://github.com/simple-icons/simple-icons, release 16.39.0 (commit `bc45c48635e9d453cae891be6f68c1cd665a383b`), https://simpleicons.org.
- Licence: CC0-1.0 for the project (full text at `apps/www/public/licenses/logos/simple-icons.txt`). Per Simple Icons' DISCLAIMER.md, CC0 does not mean every icon is CC0 and no trademark right is waived: each icon is a trademark of its owner, shown only to refer to the brand, and the brand guidelines Simple Icons lists are linked on the logo page and in the installed file.
- Icons with a licence of their own: kept only when it is public domain (CC0-1.0, Unlicense) or permissive (MIT, Apache-2.0, BSD, CC-BY 2.5/3.0/4.0); the licence and its link (or the icon's source) are written in the installed file. Left out: share-alike, non-commercial, no-derivatives, GPL family, MPL-2.0 and « custom ».
- Changes: each icon's path is filled with the brand's official colour; where that colour would not read on the light or dark tile background, the matching variant is the plain black or white version. Files are cleaned by `scripts/shared/svg-clean.mjs`.
- Brands the collection already has from SVGL or Logoforge keep their existing logo.
- Curation: only tools and integration targets are taken, each listed under a category in `scripts/logos/simple-icons-curation.mjs`; consumer, industrial, transport, retail, banking, media, game and public brands, and adult, gambling, imageboard, controversial, alcohol and tobacco brands, are left out.

<!-- import-registry:dicebear -->
## DiceBear

- Source: https://www.dicebear.com. Engine: `@dicebear/core` 10.7.0 (npm dependency, MIT). Style definitions: `@dicebear/styles` 10.6.0 (https://github.com/dicebear/styles), read pinned.
- Licences: the DiceBear code is MIT (« MIT License  Copyright (c) 2024 Florian Körner »). Each style's artwork has its own licence (https://www.dicebear.com/licenses/); only CC0 1.0 styles are used, each checked against the licence its definition declares:
  - Lorelei (`lorelei`): Lorelei by Lisa Wischofsky, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); source https://www.figma.com/community/file/1198749693280469639.
  - Notionists (`notionists`): Notionists by Zoish, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); source https://heyzoish.gumroad.com/l/notionists.
  - Notionists visage (`notionists-neutral`): Notionists by Zoish, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); source https://heyzoish.gumroad.com/l/notionists.
  - Open Peeps (`open-peeps`): Open Peeps by Pablo Stanley, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); source https://www.openpeeps.com/.
  - Pixel Art (`pixel-art`): Pixel Art by DiceBear, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); source https://www.figma.com/community/file/1198754108850888330.
  - Voxel Art (`voxel-art`): Voxel Art by DiceBear, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); source https://www.dicebear.com.
  - Voxel Bot (`voxel-bot`): Voxel Bot by DiceBear, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); source https://www.dicebear.com.
- Open Peeps by Pablo Stanley: CC0 per https://www.openpeeps.com (« The library is in the public domain under the CC0 License »).
- Not used: CC BY 4.0 styles, styles under their artist's own terms (Avataaars, Bottts), the Bootstrap-based icon style.
- Used in: `registry/dahomey/dicebear/`, installed into `components/dahomey/dicebear/`.
- Changes: Dahomey wrapper component; colours of the ground and clothing follow the theme (`--primary`, `--brand-2`, `--brand-3`).

MIT License. Copyright (c) 2024 Florian Körner. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:smoothui -->
## SmoothUI

- Source: https://smoothui.dev (registry https://smoothui.dev/r, repository https://github.com/educlopez/smoothui, demos at commit b523dd3).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2024 Eduardo Calvo »).
- Used in: `registry/dahomey/smoothui/`, installed into `components/dahomey/smoothui/`; demos in `components/imported/demos/smoothui/` (site previews only).
- Changes: Dahomey paths and colour tokens (SmoothUI's tokens and utilities rewritten onto Dahomey's); the component built on GSAP is left out.

MIT License. Copyright (c) 2024 Eduardo Calvo. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:devl -->
## devl

- Source: https://devl.dev (repository https://github.com/sean-brydon/devl.dev, commit 4484fc08d1a461c08772b74612e1a2b5f725dcfd).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Sean Brydon »). It covers devl's own code: each item's component, its demo and its art (src/registry/items/).
- Not used: coss ui (src/components/ui), which devl builds on and which is AGPL-3.0 (devl's NOTICE.md). The primitives the items call (Button, Menu, Select, Tabs…) are written for Dahomey on Base UI with the same names and props, in `registry/dahomey/devl/ui/`, MIT, Dahomey Design. The Charts items (bklit's chart library, credited to bklit, MIT, Copyright (c) 2026 uixmat) are not imported.
- Used in: `registry/dahomey/devl/`, installed into `components/dahomey/devl/`; each item with its demo (`<item>/demo.tsx`), which is also the site's preview.
- Changes: Dahomey paths and colour tokens, radii 6/8/12, no shadows, gradient fills made flat, the house's primitives in place of coss ui.

MIT License. Copyright (c) 2026 Sean Brydon. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:onlytype -->
## 0nlyType

- Source: https://thedirectors.agency/ui (registry https://thedirectors.agency/ui/r, repository https://github.com/luv-jeri/0nlyType, demos at commit 0d32592).
- Licence: MIT, LICENCE file of the repository (« MIT License  Copyright (c) 2026 Sanjay Kumar »), installed with `ot-core` as `LICENCE-0nlytype.md` next to FONT-NOTICES.md; ICON-NOTICES.md is installed with the sign component.
- Used in: `registry/dahomey/onlytype/`, installed into `components/dahomey/onlytype/`; the demos in `components/imported/demos/onlytype/` (site previews only).
- Changes: Dahomey paths; the colour tokens bridged onto Dahomey's (`styles/tokens.css`); the schemes, keys, alternative font pairs and night mode of 0nlyType removed (Dahomey's themes drive the colours); the page-wide reset of base.css removed; each component imports its stylesheets. Not imported: the other signs (icons), the appearance and mode-toggle controls, the instruction kit, CLAUDE.md and AGENTS.md.
- Fonts (SIL Open Font License 1.1, https://openfontlicense.org), only the pair the components are drawn with, as woff2 inlined in `styles/fonts.css` (Latin subsets from Fontsource, unmodified): Archivo, « Copyright 2020 The Archivo Project Authors (https://github.com/Omnibus-Type/Archivo) »; Bodoni Moda, « Copyright 2020 The Bodoni Moda Project Authors (https://github.com/indestructible-type/Bodoni) ». The full notices, with the licence text, are in FONT-NOTICES.md, installed with `ot-core`. The other six faces of 0nlyType (Schibsted Grotesk, Newsreader, Instrument Sans, EB Garamond, Bricolage Grotesque, Cormorant) are not shipped.
- Icons: the sign geometry comes from Lucide (ISC License, « Copyright (c) 2026 Lucide Icons and Contributors »), partly derived from Feather (MIT License, « Copyright (c) 2013-present Cole Bemis »); see ICON-NOTICES.md.

MIT License. Copyright (c) 2026 Sanjay Kumar. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Notion Avatar Maker (Avatars illustrés › Style Notion)

- Source: https://github.com/Mayandev/notion-avatar, read at commit `7c312403bfa35cb06726c6a6b1756251cceccdd4` (the parts of `public/avatar/preview`, each on the app's 1080 × 1080 canvas).
- Licence of the artwork: README « Assets licensed under [CC0](https://creativecommons.org/publicdomain/zero/1.0/) » (CC0 1.0). Illustration designer: Felix Wong; pack of illustrations: Noto avatar (https://abstractlab.gumroad.com/l/noto-avatar). The import stops if the README no longer says so.
- The app's code is MIT (LICENSE.md: « MIT License  Copyright (c) 2021 João Pedro Schmitz »). None of it is copied: the composer, the gallery and the maker are written for Dahomey Design; the stacking order, the white outline filter and the « no beard, details or accessories » rule of a random avatar follow the app.
- Pieces: 16 faces, 14 noses, 20 mouths, 14 eyes, 16 eyebrows, 14 glasses, 58 hairstyles, 14 accessories, 13 details, 16 beards, 10 feast pieces (Christmas, Halloween). Unchanged: files cleaned (editor data removed, ids prefixed, allowlist), rendering checked identical to the app's own composition.
- Used in: `registry/dahomey/dicebear/notion-avatar/`, installed into `components/dahomey/dicebear/notion-avatar/` (items `notion-avatar`, `notion-avatar-maker`, `notion-avatar-<part>`).

## Illustrations libres (/illustrations)

Original drawings, never redrawn: each file is downloaded from the library's official source, checked against its SHA-1 (`apps/www/lib/illustrations/entries.ts`), cleaned (editor data removed, ids prefixed, allowlist) by `scripts/illustrations/build.mjs`, and installed as a React component into `components/dahomey/illustrations/<library>/` (items `illu-<library>-<slug>`). Credit is given for every library, even where the licence does not ask for it.

- **Open Peeps** by Pablo Stanley, https://www.openpeeps.com: 93 ready-to-download Peeps (49 busts, 30 standing, 14 sitting) as published on the site. Licence CC0 1.0: « The library is in the public domain under the CC0 License. This means you can copy, modify, distribute, remix, burn, and use the work, even for commercial purposes, without asking permission. »
- **Open Doodles** by Pablo Stanley, https://www.opendoodles.com: 33 doodles and 24 compositions (SVG downloads of the site and of its compositions page). Licence CC0 1.0: « You can copy, edit, remix, share, or redraw these images for any purpose without restriction under copyright or database law (CC0 license.) » (https://www.opendoodles.com/about). The accent colour (#ff5678 and its shade #cf536d) can follow the theme on demand; nothing else is changed.
- **Humaaans** by Pablo Stanley, https://www.humaaans.com: the 5 SVG scenes published on the site. Licence: « Free for commercial or personal use. CC0 Public Domain License ».
- **IRA Design** by Creative Tim, https://iradesign.io: `SVG.zip` of https://github.com/creativetimofficial/ira-design, branch `SVG`, commit `e2e7f9f6aaff3170526a67a2434732e07407fb1e`: the outline set (17 characters, 24 objects) and 18 flat backgrounds. The gradient set, the examples and the 6 files with gradient fills are left out. Site: « Every design component we use to create our products can be downloaded for free under MIT License. »

MIT License. Copyright (c) 2013-2021 Creative Tim (https://www.creative-tim.com). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:knowns -->
## Knowns UI

- Source: https://knowns-ui.com (free registry https://knowns-ui.com/r/registry.json, repository https://github.com/knowns-dev/knowns-ui, commit e0f3590).
- Licence: « Free items are licensed under the MIT License, Copyright (c) 2026 Knowns Lab » (https://knowns-ui.com/license, last updated 7 November 2026). Only the free items are used: each was checked against the free tier of Knowns' own index (llms.txt). Knowns UI Pro items have a commercial licence and are not used, read or adapted.
- Not covered by the MIT licence and left out: the third-party logos of `lib/knowns/icons` (model providers, tools, sign-in providers) and the network marks of `lib/knowns/social.tsx`. Their data is emptied; Knowns' own neutral glyphs show instead. Terminal looks named after other products (Claude, Codex, Grok…) are not imported.
- Demo avatars: DiceBear « Notionists » by Zoish, CC0 1.0, drawn with @dicebear/core (MIT).
- Used in: `registry/dahomey/knowns/`, installed into `components/dahomey/knowns/`; demos in `components/imported/demos/knowns/` (site previews only).
- Changes: Dahomey paths and colour tokens, French demo content, trademarks removed.

MIT License. Copyright (c) 2026 Knowns Lab. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:vipui -->
## vip/ui

- Source: https://vip-ui.dev (registry https://vip-ui.dev/r, repository https://github.com/thevipinmishra/vip-ui at commit 6c1ac0e).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 vip/ui contributors »).
- Used in: `registry/dahomey/vipui/` (components in `ui/`, blocks in `blocks/`, helpers in `kit/`), installed into `components/dahomey/vipui/`; demos in `components/imported/demos/vipui/` (site previews only).
- Changes: Dahomey paths and tokens (success → brand-3, warning → primary, chart series → primary, brand-2, brand-3 and foreground tints, no card shadows); Phosphor icons swapped for lucide-react equivalents, check marks for Dahomey's rosette; tailwind-variants replaced by a helper on class-variance-authority and tailwind-merge (`kit/tv.ts`); vip/ui's easing and animation tokens written out in the classes.
- Depends on React Aria Components, React Aria and @internationalized/date (Apache-2.0, Adobe) and the Tailwind plugin tailwindcss-react-aria-components (Apache-2.0, Adobe), installed from npm; their source is not copied.

MIT License. Copyright (c) 2026 vip/ui contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:vipcharts -->
## vip/ui charts

- Source: https://vip-ui.dev (registry https://vip-ui.dev/r, repository https://github.com/thevipinmishra/vip-ui at commit 6c1ac0e).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 vip/ui contributors »).
- Used in: `registry/dahomey/vipcharts/` (charts in `charts/`, the chart frame in `ui/`), installed into `components/dahomey/vipcharts/`. The charts depend on the npm package @tanstack/charts (MIT), installed by `shadcn add`; its source is not copied.
- Changes: Dahomey paths and tokens (success → brand-3, warning → primary, chart series → primary, brand-2, brand-3 and foreground tints, no card shadows); Phosphor icons swapped for lucide-react equivalents, check marks for Dahomey's rosette; tailwind-variants replaced by a helper on class-variance-authority and tailwind-merge (`kit/tv.ts`); vip/ui's easing and animation tokens written out in the classes.
- Depends on React Aria Components, React Aria and @internationalized/date (Apache-2.0, Adobe) and the Tailwind plugin tailwindcss-react-aria-components (Apache-2.0, Adobe), installed from npm; their source is not copied.

MIT License. Copyright (c) 2026 vip/ui contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## vip/ui collections: npm packages

The vip/ui components, blocks and charts (`/collections/vip-ui`, `/collections/graphiques-vip`) rely on these npm
packages, installed as dependencies and not copied into the repository:

| Package | Use | Licence |
| --- | --- | --- |
| react-aria-components, react-aria, @internationalized/date (© Adobe) | accessible behaviour of the components (keyboard, focus, screen readers), date and colour maths | Apache-2.0 |
| tailwindcss-react-aria-components (© Adobe) | Tailwind variants for React Aria states (`selected:`, `pressed:`…), declared in the site's stylesheet and in each item's css | Apache-2.0 |
| @tanstack/charts (© Tanner Linsley) | marks, scales and transforms of the charts | MIT |
| @zag-js/react, @zag-js/editable, @zag-js/marquee, @zag-js/pagination, @zag-js/pin-input, @zag-js/qr-code, @zag-js/scroll-area, @zag-js/signature-pad, @zag-js/splitter, 1.49.0 (© 2021 Chakra UI) | state machines of the editable field, marquee, pagination, code input, QR code, scroll area, signature pad and resizable panels | MIT |
| embla-carousel-react 8.6.0 (© David Jerleke) | the carousel and the image viewer | MIT |

Apache License 2.0: http://www.apache.org/licenses/LICENSE-2.0. The packages carry their own LICENSE and NOTICE files in `node_modules`.

## Typographie (/docs/typographie)

- The `typographie` stylesheet (`apps/www/styles/typographie.css`, registry item `typographie` in `registry-typography.json`) is vip/ui's typography stylesheet (https://vip-ui.dev/typography, commit 6c1ac0e), MIT, Copyright (c) 2026 vip/ui contributors, in Dahomey's tokens. Generated by `scripts/import-registry/sources/vipui-typography.mjs`.
- The page's code (`components/typography/`, `lib/typography/`) and its sample texts are Dahomey's own.
- The eleven fonts are under the SIL Open Font License 1.1 (license field of each family's METADATA.pb in github.com/google/fonts): Geist and Geist Mono (Vercel), Inter (Rasmus Andersson), IBM Plex Sans and IBM Plex Mono (Mike Abbink, Bold Monday), Figtree (Erik Kennedy), Manrope (Mikhail Sharanda), Source Serif 4 (Frank Grießhammer), Newsreader (Production Type), Lora (Cyreal), JetBrains Mono (JetBrains). The site self-hosts them with `next/font`; the registry items (`font-*`) let the shadcn CLI load them in a project. They are not copied into the repository.

## Échelles de couleurs (/docs/themes#échelles-de-couleurs)

- The sixteen colour scales (`apps/www/lib/colors/scales.json`, registry items `echelle-*` in `registry-colors.json`) are vip/ui's colour scales (https://vip-ui.dev/colors, commit 6c1ac0e), MIT, Copyright (c) 2026 vip/ui contributors: twelve OKLCH steps each, light and dark, unchanged. Generated by `scripts/import-registry/sources/vipui-colors.mjs`. Gold and bronze are left out, and so are vip/ui's thirteen full themes (they would replace a project's background and primary, which Dahomey's own themes set).
- The page's code (`components/themes/color-scales.tsx`, `lib/colors/`), names and texts are Dahomey's own.

<!-- import-registry:beui -->
## beUI

- Source: https://beui.dev, the public beUI library (registry https://beui.dev/r/registry.json; repository https://github.com/starc007/ui-components, commit ec2558417a2df1ac808fb8bfd7b875c27f43a054).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Saurabh Chauhan »); the site's FAQ: « The public beUI library is MIT licensed, including commercial use and modification ». beUI Pro (pro.beui.dev) has a separate paid licence: none of it is used.
- Used in: `registry/dahomey/beui/`, installed into `components/dahomey/beui/`; each item with the preview scene beui.dev shows for it (`previews/…`), which is also the site's preview.
- Changes: Dahomey paths and colour tokens (beUI's theme tokens mapped onto Dahomey's), radii 6/8/12, no shadows, glows or blurred backdrops, gradient fills made flat, stock photos replaced by Dahomey renders.

MIT License. Copyright (c) 2026 Saurabh Chauhan. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:karaui -->
## karaUI

- Source: https://karaui.kamisama-v0.my.id, the karaUI library (registry https://karaui.kamisama-v0.my.id/r/registry.json; repository https://github.com/kamisama-v0/Karaui, commit 226dd47fd9bda448c344da708137f83c423d5a6b). karaUI began as a fork of beUI (https://beui.dev, by Saurabh Chauhan), whose public library is imported separately (section beUI above).
- Licence: MIT, LICENSE file of the repository, which credits both the original beUI work and karaUI.
- Used in: `registry/dahomey/karaui/`, installed into `components/dahomey/karaui/`; only what karaUI adds to beUI (app blocks, agent pieces, inputs), each item with the preview scene the karaUI site shows for it (`previews/…`), which is also the site's preview.
- Changes: Dahomey paths and colour tokens, radii 6/8/12, no shadows, glows or blurred backdrops, gradient fills made flat, neutral sample names and content.

```
MIT License

Copyright (c) 2026 Saurabh Chauhan (beUI, original work)
Copyright (c) 2026 kara (karaUI)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

<!-- import-registry:calmui -->
## Calm UI

- Source: https://calmui.dev, the free Calm UI registry (https://calmui.dev/r/registry.json; repository https://github.com/akash3444/shadcn-ui-blocks, commit cfc61718460b3a0f321745b7430ec570d6c74ba0, for the shadcn/ui primitives the items use).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright 2025 Calm UI »). Calm UI Pro has a separate paid licence: none of it is used. The website's footer (« © 2026 Calm UI. All rights reserved. ») covers the website itself, not the MIT code.
- Magic UI: the dot pattern, particles, animated grid pattern and marquee that Calm UI copies are Magic UI's components (MIT License, « Copyright (c) Magic UI », https://github.com/magicuidesign/magicui); they keep that notice. The shadcn/ui primitives shipped with some items (`primitives/`) keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).
- Used in: `registry/dahomey/calmui/`, installed into `components/dahomey/calmui/`.
- Changes: Dahomey paths and colour tokens; Dahomey's own primitives (button, badge, card, input…) in place of shadcn's; radii 6/8/12, no shadows, glows or blurred backdrops, gradient fills made flat; stock photos and generated faces replaced by Dahomey renders and bot portraits; brand names in sample copy made neutral; check icons replaced by Dahomey's rosette. Calm UI's own illustrations (public/images of the repository, MIT) are copied, as WebP, to `public/demo-media/calmui/` for the previews.

MIT License. Copyright 2025 Calm UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:avara -->
## Avara UI

- Source: https://avaraui.com, the free Avara UI registry (https://avaraui.com/r/registry.json; repository https://github.com/AlgorizeTech/Avara-UI, commit 14a6d63ca940a3ba6782cba986d1d9a4c5415823).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 AlgorizeTech »). Six primitives of the source (accordion, avatar, badge, button, sheet, slider) are derived from shadcn/ui, MIT, « Copyright (c) 2023 shadcn », per the repository's THIRD-PARTY-NOTICES.md.
- Trademarks: « Avara UI » and « AlgorizeTech » are trademarks of AlgorizeTech (TRADEMARKS.md of the repository). Dahomey Design only states that these items are derived from Avara UI; they are published as @dahomey items, not as an official AlgorizeTech registry.
- Used in: `registry/dahomey/avara/`, installed into `components/dahomey/avara/`; each item with the demo avaraui.com shows for it (`demos/…`), which is also the site's preview.
- Changes: Dahomey paths and colour tokens, radii 6/8/12, no shadows, glows or blurred backdrops, gradient fills made flat, stock photos replaced by Dahomey renders, sample names and brands replaced by neutral ones; GSAP components taken in their Motion builds.

MIT License. Copyright (c) 2026 AlgorizeTech. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

shadcn/ui: MIT License. Copyright (c) 2023 shadcn. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.

## GSAP (npm package `gsap`)

- Package: `gsap` 3.15.1 (https://gsap.com), installed from npm as a dependency of `apps/www`; its code is not copied into the repository.
- Licence: not MIT or Apache. The package names its licence in its `package.json` (`"license": "Standard 'no charge' license: https://gsap.com/standard-license."`) and its README (« GreenSock's standard "no charge" license can be viewed at https://gsap.com/standard-license », « Copyright (c) 2008-2026, GreenSock. All rights reserved. »). The package ships no LICENSE file. Its source files carry the notice « @license Copyright 2008-2026, GreenSock. All rights reserved. Subject to the terms at https://gsap.com/standard-license ».
- Licence page: https://gsap.com/standard-license (« Standard "No Charge" GSAP License », Webflow, effective 30 April 2025).
- Used only by three Avara UI items that exist only as GSAP builds: `avara-ai-chat-workspace`, `avara-animated-list` and `avara-animated-number` (`registry/dahomey/avara/`). They use GSAP's core only, no plugin. A test checks that no other item depends on `gsap`.

<!-- import-registry:davinciui -->
## DavinciUI

- Source: https://www.davinciui.com, the DavinciUI component library (repository https://github.com/sorkhademanthan/davinciui, commit e23a2a1cf864afa6e259ab5c677312ecd7c1d519: the shadcn registry in apps/web/public/r). « Premium Components » is only a category name there: the whole repository is MIT.
- Licence: MIT, LICENSE file of the repository (« Copyright (c) 2026 Manthan Sorkhade »).
- Used in: `registry/dahomey/davinciui/`, installed into `components/dahomey/davinciui/`; previews in `components/imported/demos/davinciui/` (site previews only), from the usage the DavinciUI docs give.
- Changes: Dahomey paths and colour tokens, no drop shadows, motion instead of framer-motion, an optional page scroll lock on the preloaders, no glow or vignette, the glass dock's gradient scenes flattened; French sample copy and Dahomey photos and video in the previews.

<!-- import-registry:fancy -->
## Fancy Components

- Source: https://www.fancycomponents.dev, the Fancy Components library (repository https://github.com/danielpetho/fancy, commit adde0decb77b0e7e12886f9bbdab9eee1660fae5: src/fancy/components and the demos in src/fancy/examples). The library has no paid tier.
- Licence: MIT, LICENSE file of the repository (« Copyright (c) 2024 Daniel Petho »).
- Used in: `registry/dahomey/fancy/`, installed into `components/dahomey/fancy/`; each item with the demo fancycomponents.dev shows for it (`examples/…`), which is also the site's preview.
- Changes: Dahomey paths and colour tokens, the page fonts (Geist, Geist Mono) instead of the site's display fonts, no drop shadows, `uuid` replaced by React's `useId`; demos with French sample copy, Dahomey photos and video instead of stock pictures, no smooth-scroll library (native scroll).

<!-- import-registry:uiception -->
## uiception

- Source: https://uiception.com/blocks, the uiception block library (repository https://github.com/jefferypippitt/uiception, commit 13d4b24d3513df2befebe3c8b9ecb42647a5bf9b: the shadcn registry in public/r). The library has no paid tier.
- Licence: MIT, LICENSE file of the repository (« Copyright (c) 2026 Jeffery Pippitt »).
- Used in: `registry/dahomey/uiception/`, installed into `components/dahomey/uiception/`; each block with the parts it imports (its config, styles and hooks).
- Changes: Dahomey paths and colour tokens, the page fonts (Geist, Geist Mono) instead of `geist` and Google fonts, no drop shadows or decorative gradients, neutral sample names.

```
MIT License

Copyright (c) 2026 Manthan Sorkhade

Copyright (c) 2024 Daniel Petho

Copyright (c) 2026 Jeffery Pippitt

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

<!-- import-registry:aicanvas -->
## AI Canvas

- Source: https://aicanvas.me (repository https://github.com/aicanvas-me/aicanvas, commit 5304e37f4e7a8ce4dacd59c4a8f04873fde676d8).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 AI Canvas »). It covers the free library (`components-workspace/`) and the free design system Andromeda Legacy (`design-systems/andromeda/`).
- Not used: AI Canvas Premium (premium standalones, Andromeda Pro and its templates, the AI Brain), which is proprietary and lives outside the repository; AI Canvas's Line icons (not MIT), swapped for lucide-react; the photos of AI Canvas's image CDN, replaced by Dahomey's own.
- Used in: `registry/dahomey/aicanvas/` (installed into `components/dahomey/aicanvas/`) and `registry/dahomey/andromeda/` (installed into `components/dahomey/andromeda/`).
- Changes: Dahomey paths, `motion/react` for framer-motion, lucide-react icons, Dahomey's dark mode attribute, Dahomey colour tokens and fonts, decorative gradients, glows and gold flattened, neutral French sample content.

MIT License. Copyright (c) 2026 AI Canvas. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:andromeda -->
## Andromeda Legacy

- Source: https://aicanvas.me/design-systems/andromeda (repository https://github.com/aicanvas-me/aicanvas, commit 5304e37f4e7a8ce4dacd59c4a8f04873fde676d8, folder design-systems/andromeda/ and the component demos of app/_lib/andromeda/andromeda-demos.tsx).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 AI Canvas »); the README calls Andromeda Legacy « free to use, forever ».
- Not used: Andromeda Pro, its templates and the installable AI Brain (AI Canvas Premium, proprietary); the unpublished exchange-terminal example; AI Canvas's Line icons (lucide-react instead); the Andromeda logo mark (a lucide glyph instead).
- Used in: `registry/dahomey/andromeda/`, installed into `components/dahomey/andromeda/`.
- Changes: colour tokens read Dahomey's theme variables, decorative gradients and shadows are flat, Dahomey's mono font, `motion/react` for framer-motion, neutral French sample names and Dahomey's pictures.

MIT License. Copyright (c) 2026 AI Canvas. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- dependency:matter-js -->
## matter-js

- Package: `matter-js` 0.20.0 (https://github.com/liabru/matter-js), a 2D physics engine.
- Licence: MIT, « Copyright (c) Liam Brummitt and contributors ».
- Used by: two AI Canvas items only, the sticker wall (`aicanvas-sticker-wall`) and the emoji reaction jar (`aicanvas-jar-of-emotions`), loaded on the client with a dynamic import.

<!-- import-registry:bjork -->
## BJORK UI

- Source: https://ui.isaiahbjork.com, BJORK UI (registry https://ui.isaiahbjork.com/registry.json; repository https://github.com/isaiahbjork/ui, commit c49285c9694bc25175183ee4dbeaedf5aba1644e).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Isaiah Bjork »). The site has no paid tier.
- Used in: `registry/dahomey/bjork/`, installed into `components/dahomey/bjork/`; each item with the demo scene ui.isaiahbjork.com shows for it (`previews/…`), which is also the site's preview.
- Changes: Dahomey paths; BJORK's `--bjork-*` tokens defined from Dahomey's (surfaces, text, --primary), canvas colours read from them at run time; `framer-motion` reads `motion/react`, `next-themes` reads Dahomey's mode, `web-haptics` becomes a `navigator.vibrate` call; radii up to 12px, no shadows, glows or blurred backdrops, gradient fills made flat, the BJORK Grotesk font replaced by Geist, stock photos replaced by Dahomey renders, sample names and brands made neutral.

MIT License. Copyright (c) 2026 Isaiah Bjork. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:taut -->
## Taut UI

- Source: https://taut-ui.com, Taut UI (registry https://taut-ui.com/r/registry.json; repository https://github.com/Williamlp-dev/taut-ui, commit 4f3a821db63bd4ed5da7f965553a3f25438e3008).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Williamlp-dev »). The site has no paid tier.
- Used in: `registry/dahomey/taut/`, installed into `components/dahomey/taut/`: the particles (composed examples), with Taut's own Base UI components (`ui/`) and its motion helpers (`lib/morph`, `lib/ripple`), which install with them.
- Changes: Dahomey paths and colour tokens (success → brand-3, info → brand-2, warning → primary), radii 6/8/12 (pills kept), no drop shadows, a check mark is Dahomey's rosette, sample names made neutral.

MIT License. Copyright (c) 2026 Williamlp-dev. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:chartory -->
## Chartory

- Source: https://usechartory.com, Chartory's free charts (repository https://github.com/chartory/charts, commit d164438c38f92abbf5139f6712e7b6871f739833; registry @chartory).
- Licence: MIT, LICENSE.md of the repository (« MIT License  Copyright (c) 2026 BEY AGENCY LTD »). Only the free charts are in this repository (`meta.access: "free"`); Chartory's paid offer is not used.
- Used in: `registry/dahomey/chartory/`, installed into `components/dahomey/chartory/`: each chart with its sample data, its plot and Chartory's SVG engine.
- Changes: Dahomey paths; Chartory's theme (chartory.css) is not installed, the chart tokens are defined from Dahomey's (surfaces, text, --primary, --brand-2/3) in each item's css; areas are flat tints; the composer shell's soft shadows are not drawn; Chartory's motion classes are kept.

MIT License. Copyright (c) 2026 BEY AGENCY LTD. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:gooseui -->
## GooseUI

- Source: https://gooseui.pro, GooseUI (/docs/components and /docs/effects; registry https://gooseui.pro/r/registry.json; repository https://github.com/goosen-x/gooseui, commit 04221b0b206fe507111ed7cad0d906961cae4a9e).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2024 GooseUI »). The site has no paid tier.
- Used in: `registry/dahomey/gooseui/`, installed into `components/dahomey/gooseui/`: each listed item with the scene its docs page shows (`previews/…`, English copy) and GooseUI's own primitives it uses (`ui/`, `hooks/`, `lib/`), which install with it. GooseUI's drawings used by those scenes (silhouettes, a long landing wireframe) are in `apps/www/public/demo-media/gooseui/`.
- Not taken: the docs' stock photos and videos (Unsplash, Mixkit, YouTube CC BY, not under MIT) — the scenes show Dahomey's CC0 photos, its Ganvié video and its bot portraits instead.
- Changes: Dahomey paths and colour tokens, radii 6/8/12, no drop shadows or blurred backdrops, Russian copy removed, sample names made neutral.

MIT License. Copyright (c) 2024 GooseUI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:assistantui -->
## assistant-ui

- Source: https://www.assistant-ui.com, its « Elements » (repository https://github.com/assistant-ui/assistant-ui, commit 9c1f18ef46dd31200307dfaac090fd49c676d176: `packages/ui/src/components/react/assistant-ui/` and the demos of `apps/docs/components/demo/`).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 AgentbaseAI Inc. »). Only the public repository is used; the paid assistant-ui Cloud is a hosted service and nothing here calls it.
- The `shimmer` utility of `styles/assistantui.css` is the stylesheet of the package tw-shimmer, from the same repository and licence (`packages/tw-shimmer/src/index.css`).
- Used in: `registry/dahomey/assistantui/`, installed into `components/dahomey/assistantui/`; each item with the demo scene the site plays for it (`previews/…`), which is also the site's preview.
- Changes: Dahomey paths and tokens; bordered cards become tinted surfaces, live accents follow --primary, radii up to 12px, no shadows; check marks are Dahomey's rosette; sample conversations and the elements' labels translated into French, with neutral names and no brand or AI product name.

MIT License. Copyright (c) 2026 AgentbaseAI Inc. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:reactaria -->
## React Aria

- Source: https://react-aria.adobe.com, repository https://github.com/adobe/react-spectrum at commit 04dc5c366c3015488f26852a005f1dc3bcc58bae: the Tailwind starter kit (`starters/tailwind/src`, `starters/tailwind/stories/TokenField.stories.tsx`), the docs' examples gallery (`packages/dev/s2-docs/pages/react-aria/examples`: swipeable tabs, photo library) and the « Custom calendar systems » example of `packages/dev/s2-docs/pages/react-aria/Calendar.mdx`.
- Licence: Apache License 2.0, LICENSE of the repository (« Copyright 2019 Adobe »). The repository's NOTICE.txt is reproduced below, as section 4(d) of the licence asks.
- Used in: `registry/dahomey/reactaria/`, installed into `components/dahomey/reactaria/` (starter components in `ui/`, the swipeable tabs in `swipeable-tabs/`, the photo library in `photo-library/`); demos in `components/imported/demos/reactaria/` (site previews only).
- Changes (every changed file carries a notice saying it was adapted): Dahomey paths; Tailwind colours mapped to Dahomey's tokens (accent → --primary, neutrals → surfaces, text and borders; `dark:` classes dropped, the tokens follow the mode); popovers on Dahomey's popover surface without shadow, frosted glass or the tw-animate-css entry classes; tailwind-variants replaced by Dahomey's `tv()` helper on tailwind-merge (`ui/tv.ts`); the list's check mark replaced by Dahomey's rosette (`ui/rosette.tsx`); the photo library's CSS class names prefixed with `rap-`, its light-dark() colours mapped to Dahomey's tokens, its drag shadow removed, its Unsplash photos replaced by Dahomey's own pictures and its albums and copy put into French; the fiscal calendar and the tokenizing field turned from docs and story snippets into components; French sample copy.
- Depends on React Aria Components and @internationalized/date (Apache-2.0, Adobe) and the Tailwind plugin tailwindcss-react-aria-components (Apache-2.0, Adobe), installed from npm; their source is not copied.

### NOTICE.txt (adobe/react-spectrum)

```text
React-Spectrum
===


The following is a list of sources from which code was used/modified in this codebase.

-------------------------------------------------------------------------------
This codebase contains a modified portion of code from Adobe which can be obtained at:
  * SOURCE:
    * https://www.npmjs.com/package/@adobe/react-spectrum-ui
  * LICENSE:
    * https://unpkg.com/@adobe/react-spectrum-ui@1.0.1/LICENSE

  * SOURCE:
    * https://www.npmjs.com/package/@adobe/react-spectrum-workflow
  * LICENSE:
    * https://unpkg.com/@adobe/react-spectrum-workflow@1.0.1/LICENSE

  * SOURCE:
    * https://www.npmjs.com/package/@adobe/react-spectrum-workflow-color
  * LICENSE:
    * https://unpkg.com/@adobe/react-spectrum-workflow-color@1.0.1/LICENSE

-------------------------------------------------------------------------------
This codebase contains a portion of code from react which can be obtained at:
  * SOURCE:
    * https://github.com/facebook/react/tree/cc7c1aece46a6b69b41958d731e0fd27c94bfc6c/packages/react-interactions

  * LICENSE:
    MIT License

    Copyright (c) Facebook, Inc. and its affiliates.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

-------------------------------------------------------------------------------
This codebase contains a modified portion of code from react-window which can be obtained at:
  * SOURCE:
    * https://github.com/bvaughn/react-window/blob/master/src/createGridComponent.js

  * LICENSE:
    The MIT License (MIT)

    Copyright (c) 2018 Brian Vaughn

    Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

-------------------------------------------------------------------------------
This codebase contains a modified portion of code from focus-options-polyfill which can be obtained at:
  * SOURCE:
    * https://github.com/calvellido/focus-options-polyfill

  * LICENSE:
    MIT License

    Copyright (c) 2018 Juan Valencia

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

-------------------------------------------------------------------------------

This codebase contains a portion of code that vuejs adapted from jest-dom which can be obtained at:
  * SOURCE:
    * https://github.com/vuejs/vue-test-utils-next/blob/master/src/utils/isElementVisible.ts
  * LICENSE:
    * https://github.com/vuejs/vue-test-utils-next/blob/master/LICENSE

  * SOURCE:
    * https://github.com/testing-library/jest-dom/blob/main/src/to-be-visible.js
  * LICENSE:
    * https://github.com/testing-library/jest-dom/blob/main/LICENSE

------------------------------------------------------------------------------
This codebase contains a modified portion of code from ICU which can be obtained at:
  * SOURCE:
    * https://github.com/unicode-org/icu

  * LICENSE:
    COPYRIGHT AND PERMISSION NOTICE (ICU 58 and later)

    Copyright © 1991-2020 Unicode, Inc. All rights reserved.
    Distributed under the Terms of Use in https://www.unicode.org/copyright.html.

    Permission is hereby granted, free of charge, to any person obtaining
    a copy of the Unicode data files and any associated documentation
    (the "Data Files") or Unicode software and any associated documentation
    (the "Software") to deal in the Data Files or Software
    without restriction, including without limitation the rights to use,
    copy, modify, merge, publish, distribute, and/or sell copies of
    the Data Files or Software, and to permit persons to whom the Data Files
    or Software are furnished to do so, provided that either
    (a) this copyright and permission notice appear with all copies
    of the Data Files or Software, or
    (b) this copyright and permission notice appear in associated
    Documentation.

    THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF
    ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
    WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
    NONINFRINGEMENT OF THIRD PARTY RIGHTS.
    IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS
    NOTICE BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL
    DAMAGES, OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE,
    DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
    TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THE DATA FILES OR SOFTWARE.

    Except as contained in this notice, the name of a copyright holder
    shall not be used in advertising or otherwise to promote the sale,
    use or other dealings in these Data Files or Software without prior
    written authorization of the copyright holder.

-------------------------------------------------------------------------------
This codebase contains a modified portion of code from the TC39 Temporal proposal which can be obtained at:
  * SOURCE:
    * https://github.com/tc39/proposal-temporal

  * LICENSE:
    Copyright (c) 2017, 2018, 2019, 2020
        Ecma International. All rights reserved.

    All Software contained in this document ("Software") is protected by copyright
    and is being made available under the "BSD License", included below.

    This Software may be subject to third party rights (rights from parties other
    than Ecma International), including patent rights, and no licenses under such
    third party rights are granted under this license even if the third party
    concerned is a member of Ecma International.

    SEE THE ECMA CODE OF CONDUCT IN PATENT MATTERS AVAILABLE AT
    https://ecma-international.org/memento/codeofconduct.htm
    FOR INFORMATION REGARDING THE LICENSING OF PATENT CLAIMS THAT ARE REQUIRED TO
    IMPLEMENT ECMA INTERNATIONAL STANDARDS.


    Redistribution and use in source and binary forms, with or without
    modification, are permitted provided that the following conditions are met:

    1. Redistributions of source code must retain the above copyright notice, this
      list of conditions and the following disclaimer.

    2. Redistributions in binary form must reproduce the above copyright notice,
      this list of conditions and the following disclaimer in the documentation
      and/or other materials provided with the distribution.

    3. Neither the name of the authors nor Ecma International may be used to
    endorse or promote products derived from this software without specific prior
    written permission.

    THIS SOFTWARE IS PROVIDED BY THE ECMA INTERNATIONAL "AS IS" AND
    ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
    IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
    ARE DISCLAIMED. IN NO EVENT SHALL ECMA INTERNATIONAL BE LIABLE
    FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
    DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS
    OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
    HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT
    LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY
    OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF
    SUCH DAMAGE.


-------------------------------------------------------------------------------
This codebase contains a modified portion of code from Yarn berry which can be obtained at:
  * SOURCE:
    * https://github.com/yarnpkg/berry

  * LICENSE:
    BSD 2-Clause License

    Copyright (c) 2016-present, Yarn Contributors. All rights reserved.

    Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

    Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

    Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

    THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


-------------------------------------------------------------------------------
This codebase contains a modified portion of code from Microsoft which can be obtained at:
  * SOURCE:
    * https://github.com/microsoft/tabster

  * LICENSE:
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE
```

### Apache License 2.0 (adobe/react-spectrum, LICENSE)

```text
                                 Apache License

<!-- import-registry:wideset -->
## Wideset

- Source: https://wideset.co, the Wideset design system by Widelab (registry https://wideset.co/r/registry.json, built from the repository https://github.com/widelab-co/wideset at commit 49d6c9260ce5428318897ecf8db8b1ba85776ee9, branch develop).
- Licence: Apache License 2.0 (LICENSE of the repository, full text below), with the NOTICE file reproduced below as section 4(d) of the licence requires.
- Used in: `registry/dahomey/wideset/`, installed into `components/dahomey/wideset/`: application screens (blocks) with the Wideset components they are built from, and Wideset's stylesheet (`styles/wideset.css`).
- Changes (Apache-2.0 section 4(b)): every modified file says so in its header. Colours, surfaces, radii and shadows drawn with Dahomey's tokens (the stylesheet is rewritten, the classes are Wideset's); Remix Icon replaced by lucide; blocks fill their container instead of the viewport; popovers and dialogs of a preview open inside its frame; sample portraits replaced by initials and sample names made neutral.

NOTICE:

```
Wideset Design System
Copyright 2026 Widelab

This product includes software developed by Widelab (https://widelab.co)
as part of Wideset, an open-source design system (https://wideset.co).
Source code: https://github.com/widelab-co/wideset
```

Licence:

```
Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright 2019 Adobe

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
```
<!-- import-registry:reactframe -->
## ReactFrame

- Source: https://reactframe.com/components and https://reactframe.com/blocks, free items only (public registry https://reactframe.com/r/registry.json; repository https://github.com/AhmetLoca/reactframe-public, commit 6c64ef60fe035543ef53d64aa580c790dc2e5f26).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 ReactFrame »). Premium items (All-Access) have a paid licence: none is used, fetched or read.
- Used in: `registry/dahomey/reactframe/`, installed into `components/dahomey/reactframe/`.
- Changes: the `theme` prop follows the page's mode, both palettes mapped onto Dahomey's colour tokens, radii 6/8/12, no drop shadows or glows, demo photographs replaced by Dahomey's own pictures, sample names made neutral, a check mark is Dahomey's rosette.

MIT License. Copyright (c) 2026 ReactFrame. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
<!-- import-registry:pdfcn -->
## pdfcn

- Source: https://pdfcn.dev, repository https://github.com/shadcn-labs/pdfcn at commit 0a169c96667b1dadb9f951f308b6cd9bd0d96e84: the built registry of the Takumi base (`apps/web/public/r/takumi/*.json`, `apps/web/public/r/theme-*.json`) and the docs examples (`apps/web/examples/takumi`).
- Licence: MIT, « Copyright (c) 2026 Shadcn Labs » (LICENSE of the repository, reproduced below).
- Used in: `registry/dahomey/pdfcn/`, installed into `components/dahomey/pdfcn/` (components in `pdf/`, documents in `pdf/blocks/`, themes in `lib/pdf-themes/`); demos in `components/imported/demos/pdfcn/` (site previews only).
- Changes (every file carries a notice saying it was adapted): Dahomey paths; sample content put into French and made neutral (fictional companies and people, euros, example.com addresses, no brand); the docs' preview sizes kept, each document shown on its sheet. PDF colours stay the themes' own print colours.
- Depends on takumi-pdf and @takumi-rs/helpers (MIT OR Apache-2.0, Kane Wang), installed from npm to render the PDF; their source is not copied.

<!-- import-registry:mdxcn -->
## mdxcn

- Source: https://mdxcn.dev, repository https://github.com/shadcn-labs/mdxcn at commit b90cfb6e84e71384029062092491224bce4e9aa9: the built registry (`public/r/*.json`) and the docs examples (`components/docs/examples.tsx`).
- Licence: MIT, « Copyright (c) 2026 Keshav Bagaade » (LICENSE of the repository, reproduced below).
- Used in: `registry/dahomey/mdxcn/`, installed into `components/dahomey/mdxcn/`; demos in `components/imported/demos/mdxcn/` (site previews only); the site's palette mapping in `styles/mdxcn.css`.
- Changes (every file carries a notice saying it was adapted): Dahomey paths; the --graph-* palette mapped to Dahomey's tokens; visible labels and number formats in French; the docs examples rewritten with French, neutral sample content.

<!-- import-registry:editorcn -->
## editorcn

- Source: https://www.rtecn.space, repository https://github.com/shadcn-labs/editorcn at commit 87d4328538d30855e106f3bdc05ad3dec17f76e5: the built registry of the Base UI style (`apps/web/public/r/styles/base-nova/*.json`), the Base UI popover and dropdown menu of `packages/ui`, and the docs demos (`apps/web/src/components`).
- Licence: MIT, « Copyright (c) 2026 Abdullah Mukadam » (LICENSE of the repository, reproduced below).
- Used in: `registry/dahomey/editorcn/`, installed into `components/dahomey/editorcn/`; demos in `components/imported/demos/editorcn/` (site previews only).
- Changes (every file carries a notice saying it was adapted): Dahomey paths and tokens; Dahomey's button, avatar, kbd and tooltip in place of shadcn's; the Mermaid extension and the code block's live Mermaid preview removed; French interface labels; the docs demos rewritten with French, neutral sample content.
- Depends on Tiptap (@tiptap/*, MIT, ueberdosis), prettier (MIT) and xss (MIT), installed from npm; their source is not copied.

<!-- import-registry:formbuilder -->
## Form Builder

- Source: https://www.shadcn-form.com, repository https://github.com/shadcn-labs/form-builder at commit 4fbae4ef98caa0296560e5749648305b9263f92a: `registry.json` and the files it lists (`components/ui`), and the docs demos (`components/components`, `components/funny`).
- Licence: MIT, « Copyright (c) 2025 Hasan Harman » (LICENSE of the repository, reproduced below).
- Used in: `registry/dahomey/formbuilder/`, installed into `components/dahomey/formbuilder/`; demos in `components/imported/demos/formbuilder/` (site previews only).
- Changes (every file carries a notice saying it was adapted): Dahomey paths and tokens; Dahomey's button and input in place of shadcn's; the commentary and labels of the two upload games in French.

<!-- import-registry:ogimagecn -->
## ogimagecn

- Source: https://ogimagecn.com, repository https://github.com/shadcn-labs/ogimagecn at commit 4d3d108abd44856cc924a3c6e02a5d37d02d5457: the built registry (`public/r/*.json`).
- Licence: MIT, « Copyright (c) 2026 Shadcn Labs » (LICENSE of the repository, reproduced below).
- Used in: `registry/dahomey/ogimagecn/`, installed into `components/dahomey/ogimagecn/`; demos in `components/imported/demos/ogimagecn/` (site previews only).
- Changes (every file carries a notice saying it was adapted): Dahomey paths; decorative radial glows and gradient fills flattened; French, neutral sample content in the demos.

```text
MIT License

Copyright (c) 2026 Shadcn Labs

Copyright (c) 2026 Keshav Bagaade

Copyright (c) 2026 Abdullah Mukadam

Copyright (c) 2025 Hasan Harman

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

<!-- import-registry:themesdev -->
## themes.dev UI

- Source: https://www.themes.dev/ui, the free blocks, page templates and components of the repository https://github.com/themesdev/ui (commit 3e2155b9553b20bd7b49877f318f82ae024ab8e6, registry r/*.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 themes.dev »). themes.dev's Studio, UI Pro and paid templates are not in the repository: none of them is used, fetched or read.
- The shadcn/ui primitives some items carry (`primitives/`: separator, progress, sheet, collapsible, breadcrumb, native-select) are shadcn/ui's Base UI flavour as copied in Calm UI's repository (https://github.com/akash3444/shadcn-ui-blocks, commit cfc61718460b3a0f321745b7430ec570d6c74ba0, MIT): MIT License, Copyright (c) 2023 shadcn.
- Used in: `registry/dahomey/themesdev/`, installed into `components/dahomey/themesdev/`.
- Changes: Dahomey paths and colour tokens; Dahomey's own primitives (button, badge, card, input, tabs…) in place of shadcn/ui's; radii 6/8/12, no shadows; the demo photographs (hosted on themes.dev, not in the repository) replaced by Dahomey's own pictures; sample names and product names made neutral; check icons replaced by Dahomey's rosette.

MIT License. Copyright (c) 2026 themes.dev. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:organui -->
## OrganUI

- Source: https://organui.com/docs/components, the registry of the repository https://github.com/organui/organui (branch master, commit 21439ee45a2efb8cd9d970e9b56405b294e3744d): packages/registry (Base UI build), the shadcn/ui primitives of packages/ui and the examples of apps/web.
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 OrganUI contributors »). The MIT licence covers OrganUI's code only. Its 3D organ and condition models, molecule structures, WHO growth tables and other datasets keep their own licences: none of them is imported, bundled or loaded here.
- The shadcn/ui primitives carried with the items (`ui/`) come from OrganUI's repository and keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).
- Used in: `registry/dahomey/organui/`, installed into `components/dahomey/organui/`.
- Changes: Dahomey paths, colour tokens and chart series; Dahomey's own primitives (button, badge, card, input…) in place of shadcn/ui's; icon placeholders swapped for their lucide icons; radii 6/8/12, no shadows; sample names made neutral. The sample data stays OrganUI's fictional data.

MIT License. Copyright (c) 2026 OrganUI contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:snapcn -->
## snapcn

- Source: https://snapcn.dev (repository https://github.com/shadcn-labs/snapcn, commit 050a8fa6f2ffac04a6a44903244ea65ef4f1f1a8); free registry only (registry/snap-cn, registry/snap-cn-ui). The Pro items are not in the repository and were not used.
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Sri Nath (snap-cn) »).
- Used in: `registry/dahomey/snapcn/`, installed into `components/dahomey/snapcn/`.
- Changes: Dahomey paths; the core theme's palette set to Dahomey's; Google Fonts replaced by the project's Geist (lib/local-fonts.ts); hosted demo pictures, videos and logo replaced by Dahomey's own media; brand words in defaults made neutral; items with forbidden effects left out.
- Remotion (`remotion`, `@remotion/player`, https://www.remotion.dev) is a dependency of these compositions, never copied, under its own licence (https://www.remotion.dev/license): free for individuals and for companies of up to 3 people (also non-profits and evaluation); a paid company licence is required for for-profit organisations with more than 3 people. Dahomey Design uses only the in-browser Player for its previews (no rendering server, no Lambda).

MIT License. Copyright (c) 2026 Sri Nath (snap-cn). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:affectui -->
## affectUI

- Source: https://www.affectui.com/components (with its screens, blocks, illustrations and motion), the 75 free items only, read from the public repository https://github.com/flohoeller/affectui at commit 04c27aa1c154c1edee89858848521e48af9b89e8.
- Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2026 Florian Höller (adfects) »); the site's terms state that items marked free are MIT and published there. affectUI Pro items have a paid licence: none is used, fetched or read.
- Used in: `registry/dahomey/affectui/`, installed into `components/dahomey/affectui/`.
- Changes: each item's stylesheet maps its colours onto Dahomey's tokens in light and dark (so it follows the ten themes), decorative gradients flattened, glows, shadows and blurred backdrops removed, Geist instead of Inter, radii up to 12px, sample names and brands made neutral.

MIT License. Copyright (c) 2026 Florian Höller (adfects). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:bevel -->
## Bevel

- Source: https://bevel-ui.vercel.app, Bevel (registry https://bevel-ui.vercel.app/r/registry.json, built from repository https://github.com/hiteshbandhu/bevel, commit dc3ffb7c11365d1a7cd303931d9711a44aa679c0).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 the Bevel authors »). Bevel has no paid tier.
- Used in: `registry/dahomey/bevel/`, installed into `components/dahomey/bevel/`: the paper and ink objects, with the parts they use (amount, stamp, name tag, feedback) and `styles/bevel.css` (Bevel's foundation and each item's CSS). The site's previews are each item's example from the registry.
- Changes: Bevel's light is flattened (no highlights, shades, cast shadows, glows, glass sheen or brass), materials set from Dahomey's surfaces, radii 6/8/12, `.dark` read as Dahomey's dark mode, sample names made neutral.

MIT License. Copyright (c) 2026 the Bevel authors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:caliperui -->
## Caliper UI

- Source: https://caliperui.site, Caliper UI (free components of /docs/components; registry https://caliperui.site/r/<name>.json; repository https://github.com/sarmaasis/caliperui, branch master, commit e1c5dc3ed28e993f4cb187bd6e112076ed1761a2).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Caliper UI »). Only the free registry is used: Caliper Pro, its templates and screens are a separate paid tier, nothing of it is read or used.
- Used in: `registry/dahomey/caliperui/`, installed into `components/dahomey/caliperui/`: each listed part with its own stylesheet, the Caliper parts its demo uses (button, slider…) and `styles/caliper.css` (Caliper's tokens, renamed `--cl-*`, set from Dahomey's tokens, and its shared animations). The site's previews are the demos of each part's docs page.
- Changes: Caliper's tokens renamed and mapped to Dahomey's (accent → primary, success → brand-3, warning → primary), radii 6/8/12, no drop shadows or blurred backdrops, sample names made neutral.

MIT License. Copyright (c) 2026 Caliper UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:chamaac -->
## Chamaac

- Source: https://chamaac.com, Chamaac by Amarnath (shadcn registry; repository https://github.com/amarnathdhumal/chamaac, commit 1ad2c5a108c49d35f8a9524d64473c6f30ab3056).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Amarnath »).
- Used in: `registry/dahomey/chamaac/`, installed into `components/dahomey/chamaac/`: the animated icons and the kept buttons and sections.
- Icon drawings: the animated icons trace Tabler Icons outlines (MIT, Copyright (c) 2020-2026 Paweł Kuna, https://github.com/tabler/tabler-icons), animated by Chamaac.
- Changes: Dahomey paths and colour tokens; demo photos replaced by Dahomey's own; Tabler icons swapped for lucide-react. The WebGL shaders and glowing or shimmering items are not included.

MIT License. Copyright (c) 2026 Amarnath. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:crucible -->
## Crucible

- Source: https://crucibleui.com/components (with its Backgrounds), free items only, read from the public registry https://crucibleui.com/r/registry.json on 2026-12-07. No public repository: the SHA-256 of each item JSON used is in scripts/import-registry/sources/crucible.provenance.json.
- Licence: MIT, licence page https://crucibleui.com/license (« All 114 free components, as installed from crucibleui.com/r/<name>.json, are released under the MIT License »). Crucible Pro components have a paid single-seat licence: none is used, fetched or read.
- Used in: `registry/dahomey/crucible/`, installed into `components/dahomey/crucible/`.
- Changes: Dahomey tokens in light and dark (Crucible is dark-first), canvas colours read Dahomey's tokens at run time, radii 6/8/12, glows, coloured shadows, decorative gradients and blurred backdrops removed, sample names made neutral.

MIT License. Copyright (c) 2026 Crucible (crucibleui.com). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:devsloka -->
## Devsloka UI

- Source: https://ui.devsloka.in (components, blocks and backgrounds), read from the public repository https://github.com/devsloka/ui-devsloka at commit 618711592fa361df29b798eded8aee74a6087cbb (public/r/<name>.json and the demo files).
- Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2025 devsloka »). Devsloka UI Pro (announced, paid) has no code in the repository: nothing of it is used, fetched or read.
- Used in: `registry/dahomey/devsloka/`, installed into `components/dahomey/devsloka/`. The shadcn/ui input-otp primitive shipped with the two code-entry screens (`primitives/input-otp.tsx`, copied from the repository) keeps shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).
- Changes: Dahomey tokens in light and dark (Devsloka blue becomes the theme's primary), radii 6/8/12, decorative gradients made flat, glows, coloured shadows and blurred backdrops removed, sample brands and people made neutral, stock photos replaced by Dahomey's own photographs of Benin and bot portraits. The Fuzzy Mascot keeps its own colours and shading (an illustration).

MIT License. Copyright (c) 2025 devsloka. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:eldoraui -->
## Eldora UI

- Source: https://www.eldoraui.site (components and blocks), read from the public repository https://github.com/karthikmudunuri/eldoraui at commit 6bb8fd211ecbdfa983f5780bead27d9f3890f20a (apps/www/public/r/<name>.json and the example files).
- Licence: MIT, LICENSE.md of the repository (« MIT License  Copyright (c) Mudunuri Bhaskara Karthikeya Varma »).
- Used in: `registry/dahomey/eldoraui/`, installed into `components/dahomey/eldoraui/`.
- Changes: Dahomey tokens in light and dark, radii 6/8/12, decorative gradients made flat, glows, coloured shadows and blurred backdrops removed, react-icons replaced by lucide-react, sample brands and people made neutral, stock photos replaced by Dahomey's own photographs of Benin and bot portraits. Branded device mockups and brand logos are not imported.

MIT License. Copyright (c) Mudunuri Bhaskara Karthikeya Varma. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:elements -->
## Elements

- Source: https://www.tryelements.dev (AI, developer-tool and loader components), read from the public repository https://github.com/crafter-station/elements at commit cb4d5283443a3b565893821257c886a0b6b6553b (public/r/<name>.json and the documentation examples).
- Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2025 Crafter Station »).
- Used in: `registry/dahomey/elements/`, installed into `components/dahomey/elements/`.
- Changes: Dahomey tokens in light and dark, radii 6/8/12, decorative gradients made flat, glows and blurred backdrops removed, sample brands and people made neutral. Brand logos and service integrations (Clerk, Polar, UploadThing, Upstash, GitHub, AI vendors) are not imported.

MIT License. Copyright (c) 2025 Crafter Station. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:furin -->
## Furin

- Source: https://furin.dev, Furin, free components only, read from the public registry https://furin.dev/r/registry.json on 2026-12-08 (the same 92 items as the npm package furin-ui@0.2.0). No public repository: the SHA-256 of each item JSON used is in scripts/import-registry/sources/furin.provenance.json.
- Licence: MIT for the 92 free components (https://furin.dev/docs/licenses/: « The 92 free components and the furin-ui package use the MIT license, © 2026 Marcelo Treviño Velázquez »). Furin Pro (commercial licence) is not used, fetched or read.
- Used in: `registry/dahomey/furin/`, installed into `components/dahomey/furin/`: each kept item's .tsx and .css.
- Changes: Dahomey paths; literal colours mapped onto Dahomey's tokens (primary, brand-2/3, surfaces, ink), so the items follow the ten themes in light and dark.

MIT License. Copyright (c) 2026 Marcelo Treviño Velázquez. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:geturui -->
## GetUrUI

- Source: https://geturui.com, the free GetUrUI library, read from its public shadcn registry (namespace `@geturui`, https://geturui.com/r/registry.json and https://geturui.com/r/<name>.json) on 7 December 2026; the SHA-256 of every JSON read is kept in `scripts/import-registry/sources/geturui.provenance.json`. The Pro library (`@geturui-pro`) was not read.
- Licence: MIT for the free library (https://geturui.com/legal/license, « Free items: MIT »; each free item ships the same text as LICENSE-geturui.md).
- Used in: `registry/dahomey/geturui/`, installed into `components/dahomey/geturui/`: page blocks, composed examples (cards, menus, settings) and charts, with the GetUrUI primitives they import.
- Changes: Dahomey paths and colour tokens (GetUrUI's token classes and its theme stylesheet are not used), radii 6/8/12, no drop shadows, glows, glass or gradient fills, Geist instead of Bricolage Grotesque, neutral sample names and content.

<!-- import-registry:klar -->
## Klar

- Source: https://klar.run, Klar's charts and example dashboards (registry https://klar.run/r/registry.json, built from https://github.com/klar-run/klar at commit dff08d840daea53565561d2e24064b7cbd1498f4; the scenes each chart is shown in, src/pages/charts/advanced and src/pages/charts/specimens, read from the repository at that commit).
- Licence: MIT, LICENSE file of the repository.
- Used in: `registry/dahomey/klar/`, installed into `components/dahomey/klar/`: charts, the chart kit they share, the 12 example dashboards, and the sample scenes the site previews them in (`specimens/`).
- Changes: Dahomey paths and colour tokens (Klar's token classes and its theme stylesheet are not used; its chart utilities are prefixed `klar-`), no shadows, glows or gradient fills, Geist instead of Inter, brand marks replaced by lucide icons, neutral sample names, tickers and companies.

```
MIT License

Copyright (c) 2026 geturui.com

Copyright (c) 2026 The Klar authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

<!-- import-registry:ghostui -->
## Ghost UI

- Source: https://ghost-ui.com, Ghost UI (shadcn registry; repository https://github.com/collectivecreation/ghost-ui, commit 41cb8ecf71e00bc5e1e757373e2b30c3295428aa).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Ghost UI »).
- Used in: `registry/dahomey/ghostui/`, installed into `components/dahomey/ghostui/`: the postcard, choice matrix, ranking field and fill-in-the-blank, with the Ghost UI parts they are built from (button, tabs, dialog, input, select, tooltip…), its foundation stylesheet and its tokens.
- Changes: Dahomey paths; Ghost's tokens rewritten onto Dahomey's (Dahomey keeps its colour roles, radii and fonts; Ghost's neutral palette is drawn from Dahomey's paper and ink; blurred shadows become a hairline ring); global scrollbar and code-font rules removed; IBM Plex Sans and the handwriting faces (SIL OFL) not shipped; `@react-aria/dnd` imports read from `react-aria` (same hooks). Postcard sample: neutral sender and Dahomey photos.

MIT License. Copyright (c) 2026 Ghost UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:kavynui -->
## kavynUI

- Source: https://www.kavynui.com (components, sections and backgrounds), read from its public shadcn registry https://www.kavynui.com/r/registry.json on 2026-12-08. No public repository: the SHA-256 of each JSON used is in scripts/import-registry/sources/kavynui.provenance.json.
- Licence: MIT, as the site states (« Open source, MIT » on the homepage; « License: MIT. Attribution appreciated, not required. » in llms.txt). No copyright holder is named beyond kavynUI. The templates sold on the site are not part of the library: none is used, fetched or read.
- Used in: `registry/dahomey/kavynui/`, installed into `components/dahomey/kavynui/`.
- Changes: kavynUI's tokens mapped onto Dahomey's in light and dark (its palette is not installed; its accent becomes the theme's primary), radii 6/8/12, decorative gradients made flat, glows and blurred backdrops removed, sample brands and people made neutral.

MIT License. Copyright (c) kavynUI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:mangacn -->
## mangacn

- Source: https://mangacn.romain-sonnet.fr, mangacn by Romcharted (shadcn registry; repository https://github.com/Romcharted/mangacn, commit 7b482e7df4f3cb93089ca9706f3f5401d56961b3).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Romcharted »).
- Used in: `registry/dahomey/mangacn/`, installed into `components/dahomey/mangacn/`: the manga pieces (signature/), the story landing block, the kit's gestures, its Button, Badge and Spinner wrappers, and its stylesheet `styles/mangacn.css` (imported by the site's globals.css).
- Changes: Dahomey paths; ink drawn with --foreground, paper with --background, the accent with the theme's --primary; the stylesheet no longer repaints shadcn's tokens, the body font, dialog overlays or every animation; lettering and sound effects use Geist (the kit's SIL OFL faces Patrick Hand SC, Dela Gothic One and Atkinson Hyperlegible Next are not shipped).
- Demo pictures: « Mapless », the showcase's own demo series, AI-generated for the mangacn repository (invented characters; credits in site/public/art/CREDITS.md of the repository), copied unchanged to `public/demo-media/mangacn/`. The registry items ship no picture.

MIT License. Copyright (c) 2026 Romcharted. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:neobrutal -->
## neobrutal-ui

- Source: https://neobrutal-ui.andongmin.com, neobrutal-ui (registry https://neobrutal-ui.andongmin.com/r/registry.json; repository https://github.com/andongmin94/neobrutal-ui, commit 7c8689ed32381039c40e0e40080180089f1cccff).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2023 Samuel Breznjak »). The library is free, with no paid tier.
- Used in: `registry/dahomey/neobrutal/`, installed into `components/dahomey/neobrutal/`: the components, the recharts examples and the page templates; the site's previews are the docs examples and template pages of the repository.
- Changes: the system's colours drawn from Dahomey's tokens (main → primary, ink → foreground, panels → surface-1), offset shadows kept in ink only, radii 6px, its twenty colour themes left out, check marks → Dahomey's rosette, sample names made neutral.

MIT License. Copyright (c) 2023 Samuel Breznjak. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:neonui -->
## Lagune Ops

- Source: https://ui.neon.com, its open UI registry (repository https://github.com/neondatabase/ui, commit 1fa07747ee02f0540cdcc626f0d1dfdd92a548b9, packages/registry/registry.json).
- Licence: MIT text, LICENSE file of the repository (« Copyright 2026 Databricks, Inc. »). The registry is free, with no paid tier.
- Used in: `registry/dahomey/neonui/`, installed into `components/dahomey/neonui/`: agent and AI controls, operations, usage and cost cards and a project-creation block, with their sample data, and `styles/neonui.css` (motion classes). The site's previews are the components' own demos.
- Changes: every brand mark and name removed from visible copy (its logo loader left out, a lucide spinner instead), Hugeicons swapped for lucide-react, colours from Dahomey's tokens, gradient fills made flat, glows removed, sample hosts and names neutral.

Copyright 2026 Databricks, Inc. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:neumorphism -->
## Neumorphism UI

- Source: https://neumorphism-ui.andongmin.com, Neumorphism UI (repository https://github.com/andongmin94/neumorphism-ui, commit ac542bdc6cd2b71a06018786fa63a313b784f91b, registry/catalog.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 andongmin94 »). The library is free, with no paid tier.
- Used in: `registry/dahomey/neumorphism/`, installed into `components/dahomey/neumorphism/`: the components, the recharts examples, the page templates and `styles/neumorphism.css` (its --neu-* variables set from Dahomey's tokens). The site's previews are the usage examples of its docs pages and the blocks' own examples.
- Changes: neutral soft shadows only (black and white mixes), gradient fills made flat, accent-tinted shadows replaced by neutral ones, surfaces and colours from Dahomey's tokens, radii 4/8/12, Geist, its five colour presets left out.

MIT License. Copyright (c) 2026 andongmin94. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:odysseyui -->
## Odyssey UI

- Source: https://odysseyui.com, the Odyssey UI components (namespace @odysseyui; repository https://github.com/shr3kx/odysseyUI, commit b83eb73b43a446be293cac9ae5af313aa45201e6: the shadcn registry in apps/www/public/r).
- Author: Shr3kx (Odyssey UI), https://github.com/shr3kx/odysseyUI.
- Licence: none. The repository publishes no licence file. No licence published by the author; imported with the owner's decision of 7 Dec 2026, who takes charge of contacting the author. The author is credited here, on the collection page and in every file.
- Only Odyssey UI's own components are taken; the Animate UI primitives the repository also ships (« Built on the foundation of Animate UI ») are not.
- Used in: `registry/dahomey/odysseyui/`, installed into `components/dahomey/odysseyui/`; previews in `components/imported/demos/odysseyui/` (site previews only), from the Odyssey UI docs demos.
- Changes: Dahomey paths and colour tokens, lucide-react icons instead of Hugeicons, Radix's collapsible and Dahomey's button, card and tooltip; no drop shadows; radii 8/12; neutral sample content (no brands, games or model names).

<!-- import-registry:optics -->
## Optics

- Source: https://optics.agusmayol.com.ar, Optics (repository https://github.com/agusmayol/optics, commit 1742d26f0944d4a31708bc4ed74aff72f19cf43a, registry.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2025 Agustín Mayol »). The library is free, with no paid tier.
- Used in: `registry/dahomey/optics/`, installed into `components/dahomey/optics/`: Optics' own guided tour, show-more and layout grid, with the parts they use. The site's previews are the demos of their docs pages.
- Changes: colours from Dahomey's tokens, the button's gradients, text shadows and tinted shadows made flat, sample text made neutral. Components the docs credit to other libraries are not used.

MIT License. Copyright (c) 2025 Agustín Mayol. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:panelui -->
## PanelUI

- Source: https://panelui.dev, PanelUI by Khalid Abdi, web registry (repository https://github.com/panel-ui/PanelUI, commit afd773fd38079f49205268814ae44c11318b779b, apps/docs/public/r/web).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Khalid Abdi »).
- Used in: `registry/dahomey/panelui/`, installed into `components/dahomey/panelui/`: the kept web components, with the PanelUI primitives they or their docs examples are built from.
- Changes: Dahomey paths; PanelUI's success / warning / info roles drawn with Dahomey's brand-3, primary and brand-2; demo icons from lucide-react.

MIT License. Copyright (c) 2026 Khalid Abdi. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:persianlabs -->
## PersianLabs/ui

- Source: https://ui.persian-labs.ir, the PersianLabs/ui component registry (namespace @persianlabsui; repository https://github.com/persianlabs/ui, commit 91b3f70d1baf90bb26e9e86f47525820d45ec2ff: the shadcn registry in apps/web/public/r).
- Author: PersianLabs (Taymaz Akbari), https://github.com/persianlabs/ui.
- Licence: none. The repository publishes no licence for its components (only its CLI package, packages/cli, declares MIT). No licence published by the author; imported with the owner's decision of 7 Dec 2026, who takes charge of contacting the author. The author is credited here, on the collection page and in every file.
- Upstream credits given by PersianLabs on its docs pages: the receipt printer is « rebuilt as an original compound component » after the Dqnamo receipt printer experiment (https://www.dqnamo.com/experiments/receipt-printer).
- Used in: `registry/dahomey/persianlabs/`, installed into `components/dahomey/persianlabs/`; previews in `components/imported/demos/persianlabs/` (site previews only), from the PersianLabs docs demos.
- Changes: Dahomey paths and colour tokens, no drop or inset shadows, no decorative gradient; French sample copy and Dahomey media in the previews. Logical properties and RTL handling kept.

<!-- import-registry:quill -->
## Quill

- Source: https://www.quilldesignsystem.com, the Quill Design System shadcn registry (https://www.quilldesignsystem.com/r/registry.json), read on 2026-12-08. No public repository: the SHA-256 of the index and of every item JSON is in scripts/import-registry/sources/quill.provenance.json.
- Author: Craftwell, https://www.quilldesignsystem.com.
- Licence: none. No licence is published (no repository, no licence page, no licence field in the registry). No licence published by the author; imported with the owner's decision of 7 Dec 2026, who takes charge of contacting the author. The author is credited here, on the collection page and in every file.
- Used in: `registry/dahomey/quill/`, installed into `components/dahomey/quill/`; previews in `components/imported/demos/quill/` (site previews only), from Quill's own stories.
- Changes: Quill's theme (palette, Fraunces, AI gradient) not imported; the AI gradient flattened to Dahomey's primary; Quill's size tokens written as values; French labels.
- The popover the suggestion opens in is shadcn/ui's (https://ui.shadcn.com/r/styles/base-nova/popover.json, MIT, « Copyright (c) 2023 shadcn »), shipped as `quill/ui/popover.tsx` without its drop shadow and with a portal container that can be set.

<!-- import-registry:soonish -->
## soonish

- Source: https://soonish.rushikeshmahajan.com, soonish by Rushikesh Mahajan (repository https://github.com/rushikeshmahajann/soonish, commit 20da97a944d5954467d014a0dcaa5b8f58daad0d).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Rushikesh Mahajan »).
- Used in: `registry/dahomey/soonish/`, installed into `components/dahomey/soonish/`: the loader engine (`soonish-soonish`, the package's runtime files and stylesheets) and one named wrapper per loader (`loaders/<name>.tsx`, the repository's registry template).
- Changes: Dahomey paths; the default colour is the theme's --primary (the site draws them in its accent) instead of per-loader pastels; the glow layer of the compiled fields is not drawn. Loaders the repository marks as ported from the dot-matrix reference are not included.

MIT License. Copyright (c) 2026 Rushikesh Mahajan. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:tweenly -->
## tweenly

- Source: https://trytweenly.vercel.app, tweenly (repository https://github.com/mirukullacode/tweenly, branch master, commit 27689ab5727f50f0270e4ebac3235dbec0571eb8, registry.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Manjunath Irukulla »). No paid tier.
- Used in: `registry/dahomey/tweenly/`, installed into `components/dahomey/tweenly/`: the components Dahomey did not have (expanding subscribe field, elastic switch, postage stamp card, hover media, dot chart). The site's previews render them with their documented defaults.
- Changes: its brand orange and panel colour drawn from Dahomey's tokens, sample text neutral. GSAP components, canvas pieces in a literal brand colour, glare and spotlight effects and the runner mini-game are not used.

MIT License. Copyright (c) 2026 Manjunath Irukulla. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:uai -->
## Uai

- Source: https://uaiblocks.dev (components and blocks), read from the public repository https://github.com/victor-teles/uai at commit ab6847e2c32033a487025c9b2c178ea7c83ed224 (src/registry/uai: each item's JSON and files; src/components/registry: the site's previews; src/components/ui: the shadcn/ui primitives Uai ships, Radix flavour).
- Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2026 Victor Mesquita »). The shadcn/ui primitives in `primitives/` keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).
- Used in: `registry/dahomey/uai/`, installed into `components/dahomey/uai/`; the motion utilities of Uai's theme in `styles/uai.css`.
- Changes: Dahomey tokens in light and dark (Uai's own palette is not installed; its success, warning and ink tokens map onto Dahomey's), radii 6/8/12, decorative gradients made flat, glows and blurred backdrops removed, the `radix-ui` bundle replaced by the individual @radix-ui packages, sample brands and people made neutral. Brazil-specific payment and document items are not imported.

MIT License. Copyright (c) 2026 Victor Mesquita. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:uibrik -->
## uibrik

- Source: https://uibrik.com, uibrik (free components and backgrounds of /components; registry https://uibrik.com/r/<name>.json; repository https://github.com/Malay146/uibrik, commit 1d7f763117c1fdd194466dd8afa3adbb7dfc7f7a).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 uibrik »). Only the free registry is used: uibrik Pro is a separate paid tier, nothing of it is read or used.
- Used in: `registry/dahomey/uibrik/`, installed into `components/dahomey/uibrik/`: each listed item with uibrik's shared helpers it needs (`_overlay/`, `_charts/`, `_app/`, `_onboarding/`, `_shader-background/`). The site's previews are the « Usage » examples of each item's page.
- Changes: Dahomey paths and colour tokens, radii 6/8/12, no drop shadows or blurred backdrops, gradients flattened, Tabler icons swapped for lucide-react, squircle corners drawn as rounded corners (no @squircle packages), sample names and brands made neutral, portraits replaced by Dahomey bot portraits.

MIT License. Copyright (c) 2026 uibrik. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Sections marketing (/sections)

No third-party code. The eleven items of `registry-sections.json` are adapted from the author's own projects or written for Dahomey Design (`timeline-pinned`, recreated from the behaviour of a component of unknown origin, no code taken). `public/demo-media/video/ganvie-son.mp4` is `ganvie.mp4` (above) with a soundtrack made for Dahomey Design (sine tones and filtered noise generated with ffmpeg). The comparison figures of the pricing demo are public: The Bridge Group, 2025 SDR Metrics Report, and the U.S. Bureau of Labor Statistics, Employer Costs for Employee Compensation.

<!-- import-registry:evilbuttons -->
## Evil Buttons

- Source: https://www.evilbuttons.com, Evil Buttons by radiumcoders (Shadcn Labs) (repository https://github.com/shadcn-labs/evil-buttons, branch main, commit c5486012deb9f646c7aabbba94d84a3ee357425a, registry.components.json).
- Licence: Apache License 2.0, LICENSE file of the repository (its appendix names no copyright holder; the project is published by radiumcoders under Shadcn Labs). No NOTICE file. No paid tier.
- Used in: `registry/dahomey/evilbuttons/`, installed into `components/dahomey/evilbuttons/`: the buttons Dahomey did not have (power-up brackets, thruster, cinema ticket, dither wave, ash burst, escalating doubt, slide-to-detonate, keyboard shortcut, cooldown, secret reveal).
- Changes (Apache-2.0 §4(b), stated in each file's header): colours drawn from Dahomey's tokens, the accent teal set to the theme's primary, glows on press flattened, default labels translated into French. Duplicates of existing items, glows, gloss, spotlight and RGB-split effects and the Aqua and Minecraft look-alikes are not used.

Licensed under the Apache License, Version 2.0 (the "License"); you may not use these files except in compliance with the License. You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0. Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.

<!-- import-registry:fancyui-rama -->
## Fancy UI

- Source: https://fancy-ui.rama.app, Fancy UI by RamaHerbin, React edition (repository https://github.com/RamaHerbin/fancy-ui, commit 665c6b1b1fd17a70622f3ee416a335332db11868: react/src). Not the same library as Fancy Components (fancycomponents.dev). The library has no paid tier.
- Licence: MIT, LICENSE file of the repository (« Copyright (c) 2025 RamaHerbin »).
- Used in: `registry/dahomey/fancyui-rama/`, installed into `components/dahomey/fancyui-rama/`: the kept components with the internal hooks and the opt-in sound module they import.
- Changes: Dahomey paths (no `.js` import suffixes), a `use client` directive on each component; the gift box's light burst and the sun's halo are off by default, the ribbon draws in the theme's primary; previews in French on Dahomey surfaces and photos.

```
MIT License

Copyright (c) 2025 RamaHerbin

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

<!-- import-registry:fibo -->
## fibo

- Source: https://fibo.toribryan.com, fibo (repository https://github.com/toribryan/fibo, commit 46cf883deff8a459b5ffe90c5043e38621b32f16; items read from the registry the docs serve, https://fibo.toribryan.com/r/<name>.json, SHA-256 of each JSON in scripts/import-registry/sources/fibo.provenance.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Tori Bryan »). No paid tier.
- Used in: `registry/dahomey/fibo/`, installed into `components/dahomey/fibo/`: fibo's own components and blocks Dahomey did not have (chapter scrubber, sticker avatar, pixel snail, jump bar, floating nav, token flow, integration visual, sitemap…), with the primitives they use. The site's previews are the demos of fibo's docs.
- Changes: fibo's tokens drawn from Dahomey's, radii down to 12 px, the check mark drawn as Dahomey's rosette. fibo's themes and its brand (name, rabbit) are not used.

MIT License. Copyright (c) 2026 Tori Bryan. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:filtersui -->
## FiltersUI

- Source: https://filtersui.com, FiltersUI (repository https://github.com/eugenesanu/filters-ui, commit db70dd92dcc271ea31cdc498991c82b9675ce6b4; item list from https://filtersui.com/r/registry.json, files read from the repository).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Eugen Eşanu »). The whole library is free, with no paid tier. Its icon paths are Lucide's (ISC, notice kept in `ui/icons.tsx`).
- Used in: `registry/dahomey/filtersui/`, installed into `components/dahomey/filtersui/`: the filter cards, the full board and the filter panel, with the parts they share. The site's previews are the examples of filtersui.com.
- Changes: the `--fu-*` colours drawn from Dahomey's tokens, radii down to 12 px, drop shadows and the panel's coloured edge glow removed, the check mark drawn as Dahomey's rosette, the glass magnifier picture of the empty states left out, the demo cars' real makes and models replaced by fictional ones.

MIT License. Copyright (c) 2026 Eugen Eşanu. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:fluidfunctionalism -->
## Fluid Functionalism

- Source: https://www.fluidfunctionalism.com, Fluid Functionalism by Micka Touillaud (repository https://github.com/mickadesign/fluid-functionalism, commit ec4f5105277c2079d1a7412b8588c7bd9d2cdc58, public/r).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Micka Touillaud »).
- Used in: `registry/dahomey/fluidfunctionalism/`, installed into `components/dahomey/fluidfunctionalism/`: the kept components (Base UI flavour) with the hooks and helpers they are built from.
- Changes: Dahomey paths; hover and active fills drawn with Dahomey's foreground, focus ring with Dahomey's ring; type-scale variables renamed --ffn-* (px fallbacks kept).

MIT License. Copyright (c) 2026 Micka Touillaud. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Icônes animées (/icones-animees)

- Iconimate (https://github.com/smammar100/Iconimate), MIT License, Copyright (c) 2026 Muhammad Ammar (smammar100). Used in `registry/dahomey/ui/animated-icon/`: the hover controller (`use-icon-motion.ts`, adapted from `use-hover.ts`), and the geometry and keyframes of the bell, envelope, house, gear, globe, magnifying-glass and users-three icons. Changes: one play per hover instead of a replay loop, no motion at all under prefers-reduced-motion, a parent trigger (`useIconTrigger`), Dahomey's motion tokens. The notice is kept in `animated-icon.tsx` and `use-icon-motion.ts`.
- Phosphor Icons (https://github.com/phosphor-icons/core and `@phosphor-icons/react`), MIT License, Copyright (c) 2023 Phosphor Icons. The drawn icons follow Phosphor's geometry on its 256 grid; the gesture icons and `icon-by-keyword` render Phosphor's own components, installed as the `@phosphor-icons/react` dependency.

MIT License. Copyright (c) 2026 Muhammad Ammar (smammar100). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Éditeur et diapositives (/editeur)

`rich-editor` follows the behaviour of Probo's RichEditor (`packages/ui/src/RichEditor`: slash commands, bubble menu,
table menus); no file is copied, the editor is written anew on Tiptap 3's free, MIT-licensed extensions
(@tiptap/core, react, pm, starter-kit, extension-table, extension-mention, extension-placeholder, suggestion, © Tiptap
GmbH / ueberdosis), installed from npm. No Tiptap Pro or paid extension is used. Probo's notice:

```
MIT License

Copyright (c) 2025 Probo Inc <hello@probo.com>.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

`slide-layouts`, `slide-editor` and `presentation-mode` are derived from Presenton
(https://github.com/presenton/presenton, `servers/nextjs/presentation-templates`, `PresentationMode.tsx` and the
presentation editor), licensed under the Apache License 2.0. Changes (Apache-2.0 §4(b)), stated in each file's header:
the layouts, their schemas and their drawing are new and show text only (no remote images or icons); the editor drops
Redux and inline Tiptap text for forms generated from the schemas; the presentation mode is rewritten with focus
management, announcements, swipe, idle controls and reduced-motion support. Presenton's NOTICE file lists only the
third-party packages of its own build, none of which is used here. Licence: http://www.apache.org/licenses/LICENSE-2.0

<!-- import-registry:gaia -->
## Gaia UI

- Source: https://ui.heygaia.io, Gaia UI (repository https://github.com/theexperiencecompany/gaia-ui, commit 14e20153ff1fa89897e2e90aa13eb17c69d4b156).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 The Experience Company »). The whole library is free, with no paid tier.
- Used in: `registry/dahomey/gaia/`, installed into `components/dahomey/gaia/`: search results, automation card, weather card, glass pricing card, halftone wordmark.
- Changes: Dahomey's tokens, lucide icons in place of Hugeicons, motion in place of framer-motion, Radix popovers and tooltips, flat colours in place of gradients, no site icon fetched from an outside service, the wordmark without its glow and grain, neutral sample content without any brand.

MIT License. Copyright (c) 2026 The Experience Company. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:storyboard -->
## Storyboard

- Source: based on FRAME/12 by Laqwan Brodie, https://frame12.dev (repository https://github.com/lbrodie11/frame12, commit 2252d35c54a58354e146651f88e02ad5da9fd758). Not an official FRAME/12 distribution; its name and logo are its author's marks (TRADEMARKS.md) and are not used for these components.
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Laqwan Brodie »).
- Used in: `registry/dahomey/storyboard/`, installed into `components/dahomey/storyboard/`: eight pieces, their motion hooks and the stylesheet `styles/storyboard.css` (imported by the site's `app/globals.css`).
- Changes: renamed classes; the stylesheet reduced to the kept pieces and drawn with Dahomey's tokens; Geist in place of the three OFL faces, which are not copied; previews rewritten.

MIT License. Copyright (c) 2026 Laqwan Brodie. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:bryangarage -->
## Garage UI

- Source: https://ui.bryangarage.dev, Garage UI (repository https://github.com/BryanOoh/garage-ui, commit 7591df18e095d06843228cc2df5fa282d835606b of 6 December 2026, the only version read; SHA-256 of each file in scripts/import-registry/sources/bryangarage.provenance.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Bryan Oh »), NOTICE « Garage UI is MIT licensed (see LICENSE). There are no exceptions. », as published at that commit. Later versions add the Commons Clause and none of them is used; their NOTICE states that copies taken while Garage UI was MIT alone stay MIT.
- Used in: `registry/dahomey/bryangarage/`, installed into `components/dahomey/bryangarage/`: the ten charts (box plots against limits, bars, stacked bars, columns, lines, sparkline in a sentence, Sankey, donut, scatter plot). The site's previews use the mock data of Garage UI's own previews.
- Changes: colours drawn from Dahomey's tokens, the colour ramps flattened to one colour per role, fonts set to Dahomey's. Model names in the line chart's mock data made neutral.

MIT License. Copyright (c) 2026 Bryan Oh. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:beibei -->
## Frame Design System

- Source: https://system.beibeidesign.com, Frame Design System by Beibei Zhang (repository https://github.com/BeibeiZhang/frame-design-system, commit 7ae6ff8fbf194c13121de2a65215420dadd2df06; SHA-256 of each file read in scripts/import-registry/sources/beibei.provenance.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Beibei Zhang »). The README says what it covers: « The exported React component collection is open-source and MIT licensed ». Only files of that collection are used; nothing is taken from the site itself.
- Used in: `registry/dahomey/beibei/`, installed into `components/dahomey/beibei/`: the chat input, the conversation panel with its message and its notice, the version row.
- Changes: the generated stylesheet (frame.css) is not installed, its classes are written in Tailwind on Dahomey's tokens; the gradient of the send button and of the field's edge is one flat colour. The previews are written for Dahomey with sample people that do not exist.

MIT License. Copyright (c) 2026 Beibei Zhang. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:formscn -->
## FormsCN

- Source: https://www.formscn.space/templates, FormsCN (repository https://github.com/AbdullahMukadam/formscn, commit 14782c5bec547af59463903c40a8bf4dd0d8b397).
- Licence: MIT as declared by the author. The repository holds no licence file: README.md ends with « ## License  MIT », CONTRIBUTING.md speaks of « its MIT License » and the packages' package.json carry "license": "MIT" (read on 2026-12-24). No copyright line is published. The statements and the SHA-256 of every file used are in scripts/import-registry/sources/formscn.provenance.json.
- Used in: `registry/dahomey/formscn/`, installed into `components/dahomey/formscn/`: five forms and the progress bar of the multi-step ones. The templates tied to a sign-in service are neither read nor used.
- Changes: Dahomey's fields and tokens, ids unique per form, fields in error marked for assistive technology, an `onSubmit` prop, a plain phone field, sample names and copy made neutral.

## Fonttrio

- Source: https://www.fonttrio.xyz, font pairings by KapishDima (repository https://github.com/kapishdima/fonttrio, commit 8af7098, `registry/pairings`).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 KapishDima »).
- Used in: `apps/www/lib/typography/presets.ts` (`PAIRINGS`), shown on `/docs/typographie`: eighteen combinations of three font names (eight, then ten more). No component, page or image of the site is used.
- Changes: French names; only the three fonts are kept, sizes and spacing stay those of Dahomey's typography presets.

MIT License. Copyright (c) 2026 KapishDima. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

The fonts these pairings add are not Fonttrio's. Each is under the SIL Open Font License 1.1, checked one by one in its
OFL.txt of https://github.com/google/fonts at ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9, and self-hosted by `next/font`:

- Playfair Display: Copyright 2017 The Playfair Display Project Authors (https://github.com/clauseggers/Playfair-Display), with Reserved Font Name "Playfair Display"
- Cormorant Garamond: Copyright 2015 the Cormorant Project Authors (github.com/CatharsisFonts/Cormorant)
- Libre Baskerville: Copyright 2012 The Libre Baskerville Project Authors (https://github.com/impallari/Libre-Baskerville) with Reserved Font Name Libre Baskerville.
- Bricolage Grotesque: Copyright 2022 The Bricolage Grotesque Project Authors (https://github.com/ateliertriay/bricolage)
- Outfit: Copyright 2021 The Outfit Project Authors (https://github.com/Outfitio/Outfit-Fonts)
- Space Grotesk: Copyright 2020 The Space Grotesk Project Authors (https://github.com/floriankarsten/space-grotesk)
- DM Sans: Copyright 2014 The DM Sans Project Authors (https://github.com/googlefonts/dm-fonts)
- Fira Code: Copyright 2014-2020 The Fira Code Project Authors (https://github.com/tonsky/FiraCode)
- Unbounded: Copyright 2022 The Unbounded Project Authors (https://github.com/googlefonts/unbounded) (no Reserved Font Name)
- Archivo Narrow: Copyright 2019 The Archivo Narrow Project Authors (https://github.com/Omnibus-Type/ArchivoNarrow) (no Reserved Font Name)
- EB Garamond: Copyright 2017 The EB Garamond Project Authors (https://github.com/octaviopardo/EBGaramond12) (no Reserved Font Name)
- Inter: Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter) (no Reserved Font Name)
- Inter and EB Garamond are also distributed as complete files, `apps/www/public/fonts/*-complete.woff2`, each with its OFL.txt: the variable TrueType files of google/fonts at the same commit, packed as woff2 with fontTools, glyphs and names unchanged.
- Fraunces: Copyright 2018 The Fraunces Project Authors (https://github.com/undercasetype/Fraunces) (no Reserved Font Name)
- Bitter: Copyright 2011 The Bitter Project Authors (https://github.com/solmatas/BitterPro) with Reserved Font Name "Bitter Pro".
- Space Mono: Copyright 2016 The Space Mono Project Authors (https://github.com/googlefonts/spacemono) (no Reserved Font Name)
- Source Code Pro: Copyright 2010, 2012 Adobe Systems Incorporated (http://www.adobe.com/), with Reserved Font Name 'Source'. All Rights Reserved. Source is a trademark of Adobe Systems Incorporated in the United States and/or other countries.
<!-- import-registry:gauge -->
## Gauge UI

- Source: https://www.gauge-ui.dev, Gauge UI by Thordur (repository https://github.com/thordursk/gauge-ui, commit 116ae959c998f755cea602ed92090484a765b9e5: the registry item gauge, lib/gauge-templates.ts and the Studio's renderer, components/examples).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Thordur »). The whole library is free, with no paid tier. The espresso example's Hairline engine is vendored by the repository with its own MIT notice (« MIT License, Copyright (c) 2026 Lucas Marques », github.com/lucasmarkes/hairline), kept in the file.
- Used in: `registry/dahomey/gauge/`, installed into `components/dahomey/gauge/`: the gauge primitives, the Studio's templates and their renderer, the example dashboards and the parts they use (card, button, switch, scroll area, chart, in-view hook).
- Changes: Dahomey paths; Hugeicons swapped for lucide-react; cards without drop shadow and with 12 px picture corners; the unlit track colour is a veil of the text colour instead of `muted`; `TemplateGauge`, a few lines that pick a template by id and play it as the site's hero does, added for the catalogue.

MIT License. Copyright (c) 2026 Thordur. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:groot -->
## Groot Studio

- Source: https://grootstudio.dev, Groot Studio (repository https://github.com/Subhadipjana95/Groot-Studio, commit 9a19614392c818f65a43eb13dcbc921bb93e4273; item list from https://grootstudio.dev/r/registry.json, files read from the repository).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2025 Subhadip Jana »). The whole library is free, with no paid tier.
- Used in: `registry/dahomey/groot/`, installed into `components/dahomey/groot/`: the collection that changes layout (list, cards, stack).
- Changes: Dahomey paths and colour tokens; the check of a done row drawn as Dahomey's rosette; the demo's brand names and the author's portrait replaced by neutral French labels and Dahomey's own pictures.

MIT License. Copyright (c) 2025 Subhadip Jana. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:flexnative -->
## flexnative

- Source: https://ui.flexnative.com/blocks, the ui-flx blocks by Felipe Menezes (repository https://github.com/felipemenezes098/ui-flx, commit a312706b085b0690c60721406665276ef20c36ec: the shadcn registry the repository builds in public/r, from its registry/ folder). No paid tier.
- Licence: MIT for everything in registry/ (README: « The blocks, patterns, forms, illustrations and presets in registry/ are licensed under the MIT license »; registry/LICENSE: « MIT License  Copyright (c) 2026 Felipe Menezes »). The website around them is AGPL-3.0 and is not used.
- Used in: `registry/dahomey/flexnative/`, installed into `components/dahomey/flexnative/`: the landing-page blocks (heroes, features, bento grids, content sections, call to action, lists) and the spot, scene and sketch illustrations. The shadcn/ui primitives shipped with some items (separator, item, chart, in `ui/`) keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).
- Changes: Dahomey paths and colour tokens, Dahomey's own primitives (button, badge, card, avatar, input, tabs), Geist instead of the serif display face, radii 6/8/12, no drop shadows; react-wrap-balancer replaced by a span with the same balanced wrapping; stock photos replaced by Dahomey photos, product renders and bot portraits; brand and people names in sample copy made neutral.

MIT License. Copyright (c) 2026 Felipe Menezes. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:gamekit -->
## GameKit UI

- Source: https://www.gamekitui.com, GameKit UI (repository https://github.com/slarity/gamekit-ui, commit 90c2a8d454f2cb237277337d391b245d2c22714f; item list from https://www.gamekitui.com/r/registry.json, files read from the repository).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 gamekitui contributors »). The whole library is free, with no paid tier.
- Used in: `registry/dahomey/gamekit/`, installed into `components/dahomey/gamekit/`: the snake, tic-tac-toe, memory and minesweeper games. The recreations of existing commercial games the library also ships are not imported.
- Changes: Dahomey paths; the end-of-game veils lose their backdrop blur.

MIT License. Copyright (c) 2026 gamekitui contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
<!-- import-registry:glassyui -->
## Glassy UI

- Source: https://glassyui.com, Glassy UI (repository https://github.com/alexburlis/glassyui, commit afe676047bb23fb15507cfc6f7b167118fe91d25; items from its public registry, registry.json, files under registry/glassyui/).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Glassy UI contributors »). Glassy UI Pro (paid templates, in a separate private repository) is not used or read.
- Used in: `registry/dahomey/glassyui/`, installed into `components/dahomey/glassyui/`: the glass components (surface, panel, header, controls, overlays, dock, lens, scene, logo reveal), with their stylesheets. The site's previews are the docs demos of the repository (src/components/docs/component-demos.tsx, src/components/examples/), over Dahomey photos.
- Changes: the accent blue (actions, switch) follows Dahomey's primary colour and the prominent glass turns from blue to terracotta; popovers, tooltips and sheets can open inside a given element; neutral sample names in the demos.

MIT License. Copyright (c) 2026 Glassy UI contributors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:crenspire -->
## Glass UI (Crenspire)

- Source: https://glass-ui.crenspire.com, Glass UI by Crenspire (repository https://github.com/crenspire/glass-ui, commit e74f533689525b60f28aab1c370ee44416dc508f; items from its public registry, registry.json).
- Licence: MIT, as the author declares in the repository's README, read on 2026-12-24 (« This project is licensed under the MIT License. »). The repository has no LICENSE file; package.json names Crenspire Technologies as author. The statement and the SHA-256 of every file used are in scripts/import-registry/sources/crenspire.provenance.json.
- Used in: `registry/dahomey/crenspire/`, installed into `components/dahomey/crenspire/`. The site's previews are the repository's demos (components/demos/), over Dahomey photos.
- Changes: the glass layer of app/globals.css moves next to material.ts under its own prefix (cglass), without the dock, the lens filter and the toasts; the hover glow and shimmer wrappers are left out; the calendar can open inside a given element; neutral sample names in the demos.

MIT License. Copyright (c) Crenspire Technologies. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:glasscn -->
## glasscn

- Source: https://glasscn-components.vercel.app, glasscn (repository https://github.com/kostyniuk/glasscn-components, commit 15aa50012e6b7e3c84861e66c41f2b911237c685; items from its public registry, registry.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Alex Kostyniuk »). The primitives the glass wraps are shadcn/ui's (MIT, « Copyright (c) 2023 shadcn »), as the repository ships them.
- Used in: `registry/dahomey/glasscn/`, installed into `components/dahomey/glasscn/`. The site's previews are the repository's demos (components/demo/), over Dahomey photos.
- Changes: the « liquid » treatment loses its tinted radial washes and blue rim; secondary text follows Dahomey's muted colour; a popover can open inside a given element; neutral sample names and no brands in the demos.

MIT License. Copyright (c) 2026 Alex Kostyniuk. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:bigcalendar -->
## Big Calendar

- Source: https://github.com/lramos33/big-calendar, Big Calendar by Leonardo Ramos (commit d18c9a55b5669bf1d356b0302c21790ed47a5322, `src/calendar` and the `src/components/ui` parts it uses).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2025 Leonardo Ramos »).
- Used in: `registry/dahomey/bigcalendar/`, installed into `components/dahomey/bigcalendar/`: the week and day views with their settings (visible hours, working hours, event style), the person filter and the « happening now » panel.
- Changes: Dahomey paths and colour tokens; French and English copy, Monday first in French; no drag and drop (react-dnd) and no add or edit dialog; view buttons instead of page links; container queries; accessible names; the current-time line only on today; hours checked before they apply. The sample people and events are Dahomey's.

MIT License. Copyright (c) 2025 Leonardo Ramos. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
## SoundKit (/sons)

- Source: https://soundza.com/soundkit, SoundKit by Soundza (repository https://github.com/soundza/soundkit, commit c9ec55f61fcbc784f1f0d1390c7a6f79b0e68cd4, pinned in `scripts/sounds/build.mjs`).
- Licence of the sounds: CC0 1.0, LICENSE-AUDIO file of the repository (« The audio in registry/soundza/sounds/ […] and the files it links to are CC0. Each sound was released under CC0 1.0 Universal by its creator, and Soundza dedicates its own edits […] to the public domain ») and the header of each sound module. The code of the repository is MIT (« Copyright (c) 2026 Soundza »); none of it is copied.
- Used in: 209 sounds of `/sons`, listed one by one in `scripts/sounds/soundkit.mjs`, MP3 files unchanged, credited to Soundza on the page, on each sound's page and in every installed sound file.
- Not taken: the other sounds of soundza.com, which are under the Soundza Standard License (not CC0); the 25 music beds, whose files are not in the repository; four sounds whose description names a brand; and duplicates, 21 of them Kenney sounds already in the collection.
<!-- import-registry:threecn -->
## threecn

- Source: https://threecn.dev, threecn (repository https://github.com/ln-dev7/threecn, commit ce96398ba105f0d75a716cc54b4bcbdb1c637f4e; items from its registry.json).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Leonel Ngoya »). The scenes are computed in code: they load no model, texture, environment map, font or data file. They run on three (MIT) and @react-three/fiber (MIT, « Copyright (c) 2019-2025 Poimandres »).
- Used in: `registry/dahomey/threecn/`, installed into `components/dahomey/threecn/`.
- Changes: white lights in place of tinted ones, some cameras moved back, one colour per object in place of decorative fades, colours read from Dahomey's tokens in any CSS format, no light added on light, the frame loop stopped off screen, in a hidden tab and under reduced motion, a text alternative, a fallback without WebGL, vertical swipes left to the page, and three's own controls and marching cubes in place of @react-three/drei.

MIT License. Copyright (c) 2026 Leonel Ngoya. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
<!-- import-registry:benday -->
## Benday

- Source: Benday by Kacem Mathlouthi, https://benday.kacemmathlouthi.dev (repository https://github.com/KacemMathlouthi/benday, commit 04e05f356f83ae36426b698fb08ca5ce2e4643d8).
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Kacem Mathlouthi »).
- Used in: `registry/dahomey/benday/`, installed into `components/dahomey/benday/`: one component and its six modules (baking, renderer, presets).
- Changes: no glow option; theme changes watched on the root element only; preview rewritten with Dahomey's own mark. The documentation site's font is not copied.

MIT License. Copyright (c) 2026 Kacem Mathlouthi. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- import-registry:synthkit -->
## SynthKit

- Source: SynthKit by Cory Williams (repository https://github.com/synthkit/synthkit, commit 451aeed52e5c1542301404fbbabbafc4f72f21be). Not an official SynthKit distribution; its name and logo are its author's and are not covered by the licence. The name is used here for credit only.
- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Cory Williams »).
- Used in: `registry/dahomey/synthkit/`, installed into `components/dahomey/synthkit/`: the kept parts, three instruments, their sounds and the stylesheet `styles/synthkit.css` (imported by the site's `app/globals.css`).
- Changes: one scoped stylesheet in place of the npm package; no halo round lights; Dahomey's fonts, primary colour and light or dark parts; the display keeps its readouts, without the scenes; the audio context closes with the last part; spinning stops off screen; spoken values on wheels and ribbons; the instruments' numbers removed. The source's fonts are not copied.

MIT License. Copyright (c) 2026 Cory Williams. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

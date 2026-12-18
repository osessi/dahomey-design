# Dahomey Design

**All you need to build sites and apps that look like a $10,000 studio build, not generated.** 10,000+ React and Next.js components, sections and app screens, plus illustrations, icons, animations, charts, maps and sounds. Give your AI coding agent one prompt and it searches the whole library, picks the right piece for each part of your project and installs it with the shadcn CLI.

Contemporary in their base, Dahomey in their details: the signs of Fa draw the loaders and avatars, Ifa is an animated orb with eyes for AI assistants, and a silver hairline marks what stands out.

The components are source files you copy into your project: you read them, change them, they are yours. React 19, Tailwind CSS v4, TypeScript, [Base UI](https://base-ui.com) for the interactive parts and three.js for the orb.

Site and documentation (in French): <https://design.dahomey.dev>

![The landing page: the install command and the Ifa orb listening](docs/assets/hero.png)

![Ten themes, light and dark: every component follows the primary colour](docs/assets/themes.png)

## Install

You need a React 19 + Tailwind CSS v4 project already set up with shadcn (a `components.json` at its root). Otherwise start with `pnpm dlx shadcn@latest init`.

**1. Declare the registry once**, in the `registries` key of `components.json`:

```json
{
  "registries": {
    "@dahomey": "https://design.dahomey.dev/r/{name}.json"
  }
}
```

**2. Add items by name:**

```bash
pnpm dlx shadcn@latest add @dahomey/button @dahomey/fa-loader
```

**Or skip the setup** and use an item's full URL, which works in any shadcn project:

```bash
pnpm dlx shadcn@latest add https://design.dahomey.dev/r/button.json
```

Files land in their own folder, `components/dahomey/` (the orb in `components/dahomey/orb/`), shared code in `lib/`: `import { Button } from "@/components/dahomey/button"`. They never overwrite the shadcn components in `components/ui/`. Items that use Dahomey's extra colours (`--surface-1` to `--surface-3`, `--brand-2`, `--brand-3`) add them to your `globals.css` without replacing the variables you already have, and fall back to shadcn's tokens when they are missing.

**Compatibility.** Dahomey components sit next to your shadcn components without replacing them. Interactive ones are built on Base UI, like shadcn's `base-*` styles, so they take `render` instead of Radix's `asChild`.

**Your own palette.** `https://design.dahomey.dev/r/theme?primary=%23c4521a&brand2=%236f60e6&brand3=%233d9a8b` is a shadcn theme built from three colours; the text colour on the primary is computed for contrast.

## Elements

### Display

| Item | Install | |
| --- | --- | --- |
| Fa sign | `@dahomey/fa-sign` | Draws one of the 256 signs of Fa, the divination system of Benin: two columns of four marks, each single (I) or double (II). |
| Fa loader | `@dahomey/fa-loader` | A loading indicator drawn as a Fa sign: its eight marks light up one after the other while the sign morphs into the next one, walking through all 256 signs. |
| Avatar Dù | `@dahomey/avatar-du` | A deterministic avatar: any seed (name, email, user id) always gives the same Fa sign, on a tint of one of the theme's three brand colours (primary, brand-2, brand-3). |
| Tabs | `@dahomey/tabs` | Tabs whose active tile really slides from one tab to the next, measured from the tabs themselves, so it fits labels of any width. |
| Accordion | `@dahomey/accordion` | Questions and answers that open in place: the panel height animates to its content and the chevron turns, both instant (no animation) under prefers-reduced-motion. |
| Card | `@dahomey/card` | A flat surface one step above the page, with no border and no shadow. |
| Badge | `@dahomey/badge` | Small labels for status and metadata: primary, secondary, tonal, outline, destructive, ghost, link and silver, whose 1px silver hairline has a highlight that really turns. |
| Avatar | `@dahomey/avatar` | A round avatar that shows its image once it has loaded and falls back to initials otherwise, with no flash of a broken image. |
| Table | `@dahomey/table` | A plain HTML table, styled: muted column headers, rows divided by a hairline, translucent fills for hover and selected rows so it reads on any surface, tabular figures, and horizontal scrolling inside its own container. |
| Kbd | `@dahomey/kbd` | Keyboard keys and shortcuts in Geist Mono on a small key cap. |
| Dialog | `@dahomey/dialog` | A modal window over a dimmed page, for focused tasks and confirmations. |
| Tooltip | `@dahomey/tooltip` | A short label that appears next to a control on hover and on keyboard focus, and hides on Escape or blur. |
| Toast | `@dahomey/toast` | Stacked notifications with the Sonner-style API shadcn/ui uses: mount `<Toaster />` once, then call toast(), toast.success(), toast.error(), toast.info(), toast.warning(), toast.loading(), toast.promise() and toast.dismiss() from anywhere. |
| Bot 2D (lightweight) | `@dahomey/bot-avatar` | Generated bot avatars for AI agents and chatbots: any seed always gives the same bot face, in flat, line or duotone. It blinks, follows the pointer with its eyes, and animates four states: idle, thinking, speaking and listening. Browse and edit them at `/bots`. |
| Bot 3D | `@dahomey/bot-3d` | Living 3D bots for AI agents, drawn live by WebGL (three.js): Ifa's glass orb, a glazed cube with a screen or a porcelain drone, four eye styles and three accessories in the theme's colours. They follow the pointer, blink, float, and animate listening, thinking and speaking. One shared renderer per page. |
| Icon | `@dahomey/icon` | One component for the whole icon library (19,822 icons from eight open source sets, brand logos left out, on `/icons`), in every style: outline, filled or duotone, weight, corners, dashed or dotted lines, theme colour or gradient. Each icon installs as `@dahomey/icon-<set>-<name>`. |
| Flag | `@dahomey/flag` | Flags in five shapes (4:3, square, circle, rounded, waving cloth that stays still under reduced motion), for the 540 flags on `/drapeaux`: every ISO 3166-1 country, regions and states, international organisations, peoples, pride and maritime signal flags. Each flag installs as `@dahomey/flag-<code>`. Brand logos in their official colours are on `/logos`, one item each as `@dahomey/logo-<slug>`. |

### Effects

| Item | Install | |
| --- | --- | --- |
| Ifa orb | `@dahomey/orb` | Ifa orb: an interactive WebGL (three.js) orb with eyes that expresses an AI assistant's state. |
| Ifa orb, sleeping | `@dahomey/orb-sleeping` | The Ifa orb fixed on its `sleeping` state. |
| Ifa orb, listening | `@dahomey/orb-listening` | The Ifa orb fixed on its `listening` state. |
| Ifa orb, thinking | `@dahomey/orb-thinking` | The Ifa orb fixed on its `thinking` state. |
| Ifa orb, consulting | `@dahomey/orb-consulting` | The Ifa orb fixed on its `consulting` state. |
| Ifa orb, acting | `@dahomey/orb-acting` | The Ifa orb fixed on its `acting` state. |
| Ifa orb, confirming | `@dahomey/orb-confirming` | The Ifa orb fixed on its `confirming` state. |
| Ifa orb, speaking | `@dahomey/orb-speaking` | The Ifa orb fixed on its `speaking` state. |
| Silver hairline | `@dahomey/silver` | The Dahomey silver hairline: a 1px ring whose highlight really travels around the element (an animated @property --dahomey-angle driving a conic gradient). |

### Forms

| Item | Install | |
| --- | --- | --- |
| Button | `@dahomey/button` | Button with eight variants: primary, secondary (brand 2), tonal, silver, soft (quiet fill), link, icon (square at every size) and destructive. |
| Input | `@dahomey/input` | Text input on a translucent tone instead of a border, so it reads on any surface. |
| Textarea | `@dahomey/textarea` | Multi-line text field with the same surface as Input: translucent tone, crisp focus ring, red ring when aria-invalid. |
| Label | `@dahomey/label` | Form label in the Dahomey type scale. |
| Checkbox | `@dahomey/checkbox` | Checkbox with a tick that draws itself in, and an indeterminate (mixed) state drawn as a dash. |
| Radio group | `@dahomey/radio-group` | Radio group for picking one option: arrow keys move the selection, Tab leaves the group. |
| Switch | `@dahomey/switch` | On/off switch, 36×20 (md) or 28×16 (sm). |
| Select | `@dahomey/select` | Select menu: a trigger with the Input surface and a chevron that turns, a popup that fades and scales in from the trigger, groups with mono labels, separators, a check on the selected item in the theme colour, scroll arrows for long lists. |

## Development

```bash
pnpm install
pnpm dev          # the site on http://localhost:3000
pnpm test         # unit tests
pnpm build        # registry (public/r) and site
pnpm smoke        # installs items into a stock shadcn project and builds it
pnpm e2e          # end-to-end tests (Playwright)
```

The registry is declared in `apps/www/registry.json`; its `homepage` is the one place the public URL is written for the site. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Deploying the Pro waitlist

The waitlist on `/pro` stays closed (the page shows « Inscriptions bientôt ouvertes ») until every variable below is set. It fails closed: a missing or invalid value closes it.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key. |
| `RESEND_AUDIENCE_ID` | Resend audience that holds the contacts. |
| `RESEND_FROM` | Sender of the confirmation e-mail, on a domain verified in Resend (e.g. `Dahomey Design <pro@example.com>`). |
| `WAITLIST_SECRET` | HMAC key for confirmation links and form stamps. At least 32 bytes, e.g. `openssl rand -base64 48`. Rotating it invalidates pending links. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis (REST) for rate limits and single-use link markers. |
| `SITE_URL` | Public origin used in confirmation links (e.g. `https://dahomey.design`). Never taken from the request. |
| `TRUSTED_PROXY` | Where the client IP comes from (see below). |
| `STRIPE_PAYMENT_LINK` | Optional. A Stripe payment link (https); the "Acheter" button only shows when it is set. |

Sign-up is double opt-in: the address is stored as unsubscribed (pending) and only becomes subscribed when the visitor presses the button on `/pro/confirm`. Links last 48 hours and work once; once an address confirms, any older link for it is refused, so a link left in a mailbox cannot re-subscribe someone who unsubscribed. Signing up again sends a new link.

### Client IP and `TRUSTED_PROXY`

Rate limits are per client IP, so the IP must come from a source the client cannot forge:

- `vercel` (the default when `VERCEL=1`): first entry of `x-vercel-forwarded-for`, set by Vercel's edge. A client-sent `x-forwarded-for` is ignored.
- `proxy`: last hop of `x-forwarded-for`. Only use it when exactly one reverse proxy you control sits in front of the app and appends the real client IP.
- `none` (the default elsewhere): no IP is trusted. `x-real-ip` is never used.

Without a trusted IP, every request shares one tight bucket (20 sign-ups per hour), so set `TRUSTED_PROXY` correctly in production. An unknown value is logged as a warning and treated as `none`. IPv6 clients are grouped by /64.

Other limits: 5 sign-ups per IP per 10 minutes, 300 per hour overall, and at most 1 confirmation e-mail per address per hour and 3 per day.

## Licence

MIT, see [LICENSE](LICENSE). Code adapted from other open-source projects keeps its notice, listed in [THIRD_PARTY.md](THIRD_PARTY.md).

Created by [Sêssi Olivier KAKPO](https://github.com/osessi).

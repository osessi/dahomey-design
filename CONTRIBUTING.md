# Contributing to Dahomey Design

Thank you for taking the time. Bug reports, fixes and ideas are welcome.

## Before you start

- For a bug, open an issue with the item name (`@dahomey/<name>`), what you expected, what happened, and your browser.
- For a new component or a larger change, open an issue first so we can agree on the shape before you write code.
- For a security problem, do not open an issue: see [SECURITY.md](SECURITY.md).

## Set up

Node 22 (see `.nvmrc`) and pnpm 10.

```bash
pnpm install
pnpm dev     # the site on http://localhost:3000
```

The repository is a pnpm + Turborepo workspace:

- `apps/www`: the site, the docs and the registry. Registry sources live in `apps/www/registry/dahomey/` (`ui/`, `lib/`, `examples/`), declared in `apps/www/registry.json`.
- `apps/consumer`: a stock shadcn project, used by `pnpm smoke` to check that items install cleanly.

## Rules for registry items

- Use the shadcn variable names (`--background`, `--primary`…). When an item reads `--surface-1..3`, `--brand-2` or `--brand-3`, give its class a fallback (`bg-[var(--surface-3,var(--accent))]`) and declare the variables in the item's `cssVars` in `registry.json` (a unit test checks both).
- Text must reach a 4.5:1 contrast in the ten themes, light and dark. `button-contrast.test.ts` shows how to check computed colours.
- Respect `prefers-reduced-motion`: anything that moves must stop or become instant.
- No decorative gradients, glows, glassmorphism, coloured shadows or gold. The silver hairline (`silver`) is the one ornament.
- Code taken from another open-source project keeps its licence notice in the file and is listed in `THIRD_PARTY.md`.
- Each item has a demo in `registry/dahomey/examples/<name>-demo.tsx`. User-facing text on the site is in French; code, comments and commit messages are in English.

## Before you open a pull request

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm smoke   # needs the build
pnpm e2e     # needs the build
```

Keep pull requests small and focused. Commit messages follow `type(scope): description` (`fix(registry): …`, `feat(site): …`, `docs: …`).

By contributing, you agree that your contribution is licensed under the MIT licence of this project, and you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

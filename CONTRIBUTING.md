# Contributing to Dahomey Design

Thank you for taking the time. Bug reports, fixes and ideas are welcome.

## Before you start

- For a bug, open an issue with the item name (`@dahomey/<name>`), what you expected, what happened, and your browser.
- For a new component or a larger change, open an issue first so we can agree on the shape before you write code.
- For a security problem, do not open an issue: see [SECURITY.md](SECURITY.md).

## Where things are

- `registry/`: the source files of the components.
- `items/`: the definition of each item (dependencies, CSS variables, files).

## Rules for registry items

- Use the shadcn variable names (`--background`, `--primary`…). When an item reads `--surface-1..3`, `--brand-2` or `--brand-3`, give its class a fallback (`bg-[var(--surface-3,var(--accent))]`) and declare the variables in the item's `cssVars` in `items/`.
- Text must reach a 4.5:1 contrast in the ten themes, light and dark.
- Respect `prefers-reduced-motion`: anything that moves must stop or become instant.
- No decorative gradients, glows, glassmorphism, coloured shadows or gold. The silver hairline (`silver`) is the one ornament.
- Code taken from another open-source project keeps its licence notice in the file and is listed in `THIRD_PARTY.md`.
- Code, comments and commit messages are in English.

## Before you open a pull request

Try the item in a React 19 + Tailwind CSS v4 project set up with shadcn, light and dark.

Keep pull requests small and focused. Commit messages follow `type(scope): description` (`fix(registry): …`, `feat(registry): …`, `docs: …`).

By contributing, you agree that your contribution is licensed under the MIT licence of this project, and you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

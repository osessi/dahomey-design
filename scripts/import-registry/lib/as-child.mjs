// The shadcn CLI turns a JSX `asChild` attribute into Base UI's `render` when it installs into a
// Base UI project, which breaks components built on Radix (and their own asChild props). Written
// as a spread, the prop is the same to React and the CLI leaves it alone.
export function spreadAsChild(code) {
  return code
    .replace(/(?<=\s)asChild=\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, (_, expr) => `{...{ asChild: ${expr} }}`)
    .replace(/(?<=\s)asChild(?=\s+[A-Za-z{]|\s*\/?>)/g, "{...{ asChild: true }}");
}

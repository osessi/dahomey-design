/**
 * Stand-in for a value a docs snippet uses without defining it (a save handler, an API client):
 * callable, awaitable to itself, and every property is another stand-in. Previews built from
 * snippets use it so the component renders; data the component needs is never faked with it.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a stand-in for anything
export function stub(): any {
  const target = () => proxy;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a stand-in for anything
  const proxy: any = new Proxy(target, {
    get: (_, key) => (key === "then" ? undefined : key === Symbol.toPrimitive ? () => "" : key === Symbol.iterator ? [][Symbol.iterator].bind([]) : proxy),
    apply: () => proxy,
  });
  return proxy;
}

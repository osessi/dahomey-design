/**
 * Up to `count` neighbours of `current` among `pool` (in catalogue order): the items
 * just after it and just before it, nearest first, wrapping at the ends, never itself.
 * The side panels of the icon, logo and flag pages show these.
 */
export function nearest<T>(pool: readonly T[], current: T, count: number): T[] {
  const at = pool.indexOf(current);
  if (at < 0) return pool.slice(0, count);
  const wanted = Math.min(count, pool.length - 1);
  const out: T[] = [];
  for (let step = 1; out.length < wanted; step++) {
    for (const item of [pool[(at + step) % pool.length], pool[(at - step + pool.length) % pool.length]])
      if (item !== current && !out.includes(item) && out.length < wanted) out.push(item);
  }
  return out;
}

/**
 * The item a shared link names: the page's own parameter (`?icone=`, `?logo=`, `?drapeau=`),
 * else the short `?i=` that every panel page also understands.
 */
export const sharedItem = (params: URLSearchParams, own: string): string | null => params.get(own) ?? params.get("i");

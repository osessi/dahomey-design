"use client";

import { useEffect, useState, type CSSProperties } from "react";

/* ---------- Backdrop: paper, grain and the ruled rails with their travelling signals ---------- */

const RAILS: { x: number; d: string; delay: string }[] = [
  { x: -608, d: "11s", delay: "-2s" },
  { x: -580, d: "8s", delay: "-6s" },
  { x: 580, d: "9.5s", delay: "-1s" },
  { x: 608, d: "12s", delay: "-8s" },
];

/**
 * The page backdrop: paper and grain everywhere, and on wide pages without a sidebar the four
 * ruled rails with their travelling signals. The rails fade out over the footer.
 */
export function Backdrop({ rails = true }: { rails?: boolean }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!rails) return;
    const footer = document.querySelector("[data-site-footer]");
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => setHidden(e?.isIntersecting ?? false));
    io.observe(footer);
    return () => io.disconnect();
  }, [rails]);
  return (
    <>
      <div aria-hidden="true" className="dd-paper">
        <div className="dd-grain" />
      </div>
      {rails && (
        <div aria-hidden="true" data-hidden={hidden ? "" : undefined} className="dd-rails hidden lg:block">
          {RAILS.map((r) => (
            <span key={r.x} style={{ left: `calc(50% + ${r.x}px)` }}>
              <i style={{ "--d": r.d, "--delay": r.delay } as CSSProperties} />
            </span>
          ))}
        </div>
      )}
    </>
  );
}


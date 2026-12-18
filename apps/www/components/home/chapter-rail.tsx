"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/* ---------- Chapter rail on the left, the current section lit ---------- */

export type Chapter = { id: string; label: string };

export function ChapterRail({ chapters }: { chapters: Chapter[] }) {
  const t = useTranslations("home");
  const [active, setActive] = useState(0);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const middle = window.innerHeight / 2;
        let current = 0;
        chapters.forEach((c, i) => {
          const el = document.getElementById(c.id);
          if (el && el.getBoundingClientRect().top <= middle) current = i;
        });
        setActive(current);
        const footer = document.querySelector("[data-site-footer]");
        const overHero = window.scrollY < window.innerHeight * 0.55;
        setHidden(overHero || Boolean(footer && footer.getBoundingClientRect().top < window.innerHeight));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [chapters]);
  return (
    <nav
      aria-label={t("chapters")}
      className={cn(
        "fixed top-1/2 left-3 z-30 hidden -translate-y-1/2 transition-opacity duration-300 min-[1340px]:block",
        hidden && "pointer-events-none opacity-0",
      )}
    >
      <ol className="dd-chapters grid gap-1.5">
        {chapters.map((c, i) => (
          <li key={c.id} aria-current={i === active ? "true" : undefined}>
            <a href={`#${c.id}`}>
              <i aria-hidden="true" />
              <span>
                <span className="font-mono text-[0.85em] opacity-70">{String(i + 1).padStart(2, "0")}</span>
                {c.label}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}


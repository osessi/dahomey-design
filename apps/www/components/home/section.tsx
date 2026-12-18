import type { ReactNode } from "react";

/** A chapter of the home page: centred, 1160 px at most, room above and below. */
export function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24 ${className ?? ""}`}>
      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-12 sm:gap-14">{children}</div>
    </section>
  );
}

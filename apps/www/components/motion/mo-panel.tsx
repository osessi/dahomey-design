"use client";

import { Link } from "@/i18n/navigation";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { MOTION_ANIMATIONS, MOTION_FAMILIES, MOTION_FAMILY_LABELS, MOTION_FOUNDATIONS, type MotionFamily } from "@/lib/motion/meta";
import { cn } from "@/lib/utils";
import "./motion.css";

export const ROW =
  "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";

export const familyCount = (family: MotionFamily) => MOTION_ANIMATIONS.filter((i) => i.family === family).length;

/** The foundations every animation builds on, at the foot of the panel. */
function Foundations({ current }: { current?: string }) {
  return (
    <div className="grid gap-px">
      <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-(--faint) uppercase">Fondations</p>
      {MOTION_FOUNDATIONS.map((f) => (
        <Link
          key={f.slug}
          href={`/animations/${f.slug}`}
          aria-current={f.slug === current ? "page" : undefined}
          className={cn(ROW, "text-[13px] aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground")}
        >
          <span className="truncate">{f.title}</span>
        </Link>
      ))}
    </div>
  );
}

/** The animations pages in the docs shell: the families in the collection panel, then the page. */
export function MoShell({ summary, side, current, children }: { summary?: string; side: React.ReactNode; current?: string; children: React.ReactNode }) {
  return (
    <CatalogLayout
      className="mo-page dh-item"
      panel={
        <CollectionPanel title="Familles" summary={summary} footer={<Foundations current={current} />}>
          {side}
        </CollectionPanel>
      }
    >
      {children}
    </CatalogLayout>
  );
}

export { MOTION_FAMILIES, MOTION_FAMILY_LABELS };

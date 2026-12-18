"use client";

import * as React from "react";
import { Skeleton, SkeletonSwap, SkeletonText } from "@/components/dahomey/motion/skeleton";

export default function SkeletonDemo() {
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 2600);
    return () => window.clearTimeout(timer);
  }, [loading]);

  return (
    <div className="grid w-full max-w-[360px] gap-3">
      <SkeletonSwap
        loading={loading}
        label="Chargement du profil"
        className="rounded-xl bg-muted p-4"
        fallback={
          <div className="grid gap-4">
            <div className="flex items-center gap-3">
              <Skeleton index={0} className="size-11 rounded-full bg-background" />
              <div className="grid flex-1 gap-2">
                <Skeleton index={1} className="h-3.5 w-2/3 bg-background" />
                <Skeleton index={2} className="h-3 w-1/3 bg-background" />
              </div>
            </div>
            <SkeletonText index={3} lines={3} className="[&>*]:bg-background" />
          </div>
        }
      >
        <div className="grid gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">SK</span>
            <div>
              <p className="text-sm font-semibold">Sêssi Olivier KAKPO</p>
              <p className="text-xs text-muted-foreground">Créateur de Dahomey</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Un registre de composants pour shadcn, aux couleurs du Bénin : thèmes, isométriques, diagrammes et animations.
          </p>
        </div>
      </SkeletonSwap>
      <button
        type="button"
        onClick={() => setLoading(true)}
        disabled={loading}
        className="h-8 justify-self-start rounded-md bg-muted px-3 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-ring"
      >
        Recharger
      </button>
    </div>
  );
}

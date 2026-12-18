import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Icon } from "./item-icons";
import { VerifiedBadge } from "./verified-badge";

const PERKS = ["perk0", "perk1", "perk2", "perk3"] as const;

/** The Dahomey Pro card under the table of contents. */
export function ProCard({ className }: { className?: string }) {
  const t = useTranslations("proCard");
  return (
    <aside aria-labelledby="pro-card-title" className={cn("dahomey-silver rounded-[14px] bg-surface-1 p-4", className)}>
      <div className="mb-2 flex items-center gap-2">
        <span className="grid size-[26px] place-items-center rounded-[7px] bg-[var(--soft)] text-primary">
          <Icon name="spark" className="size-3.5" />
        </span>
        <b id="pro-card-title" className="text-sm font-semibold">
          Dahomey Pro
        </b>
      </div>
      <ul className="mt-2.5 mb-3.5 grid gap-2 text-xs text-muted-foreground">
        {PERKS.map((perk, i) => (
          <li key={perk} className="flex items-center gap-2">
            <VerifiedBadge size={15} style={{ "--dh-vb-delay": `${i * 110}ms` } as CSSProperties} />
            {t(perk)}
          </li>
        ))}
      </ul>
      <Button size="sm" nativeButton={false} render={<Link href="/pro" />} className="w-full font-semibold">
        {t("goPro")}
      </Button>
    </aside>
  );
}

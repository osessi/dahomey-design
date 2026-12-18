"use client";

import { useTranslations } from "next-intl";
import { useLabel } from "@/i18n/labels";
import { Link } from "@/i18n/navigation";
import { signFromString } from "@/lib/fa";
import { cn } from "@/lib/utils";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import { Icon, type IconName } from "./icons";
import { USAGE_ICONS } from "./usage-icons";

const BADGE_KEYS = { new: "new", pro: "pro", soon: "soon" } as const;

/**
 * Silver badge. The label stays in the foreground colour (readable on every
 * theme); "Nouveau" and "Bientôt" carry the primary colour as a small dot.
 */
export function SilverBadge({ kind }: { kind: keyof typeof BADGE_KEYS }) {
  const t = useTranslations("badges");
  return (
    <span className="dahomey-silver inline-flex h-4 shrink-0 items-center gap-1 rounded-[5px] bg-surface-2 px-[7px] text-[10px] leading-none font-semibold text-foreground">
      {kind !== "pro" && <span aria-hidden className="size-1 rounded-full bg-primary" />}
      {t(BADGE_KEYS[kind])}
    </span>
  );
}

export type NavItemProps = {
  /** Stable id of the row (usage taxonomy, source id), the first key of its translation. */
  id?: string;
  href: string;
  title: string;
  /** A docs-shell icon, or the name of a lucide icon of the usage tree. */
  icon: IconName | (string & {});
  active: boolean;
  /** Number of registry items behind the row; shown when above 1. */
  count?: number;
  badge?: "new" | "pro";
  onNavigate?: () => void;
};

/**
 * A sidebar row. The active row is raised (surface-2 with a silver hairline)
 * and lit by its own Fa sign in the primary colour; no side bar.
 */
export function NavItem({ id, href, title, icon, active, count, badge, onNavigate }: NavItemProps) {
  const label = useLabel();
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-8 items-center gap-2.5 rounded-md px-2.5 transition-colors duration-200",
        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary",
        active
          ? "dahomey-silver bg-surface-2 font-medium text-foreground"
          : "text-muted-foreground hover:bg-surface-1 hover:text-foreground",
      )}
    >
      <RowIcon name={icon} className={cn("transition-colors", active && "text-primary")} />
      <span className="min-w-0 flex-1 truncate">{label(title, id)}</span>
      {count !== undefined && count > 1 && (
        <span className="font-mono text-[11px] text-[var(--faint)]">{count}</span>
      )}
      {badge && <SilverBadge kind={badge} />}
      {active && <FaSign sign={signFromString(href)} size={23} className="text-primary" data-testid="active-sign" />}
    </Link>
  );
}

/** The row's icon: a lucide icon of the usage tree (1.75 stroke, like the shell's own), else a shell icon. */
export function RowIcon({ name, className }: { name: string; className?: string }) {
  const Lucide = USAGE_ICONS[name];
  if (Lucide) return <Lucide aria-hidden strokeWidth={1.75} className={cn("size-4 shrink-0", className)} />;
  return <Icon name={name as IconName} className={className} />;
}

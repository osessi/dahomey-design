import { useTranslations } from "next-intl";
import type { ItemMeta } from "@/lib/registry";
import { Badge } from "@/registry/dahomey/ui/badge";
import { Icon, type IconName } from "./item-icons";
import { GITHUB_URL } from "@/lib/site/github";
import { itemUrl } from "@/lib/site/install";
import { RelativeDate } from "./relative-date";


export type ItemHeaderProps = {
  item: ItemMeta;
  title: string;
  lead: string;
  /** Library version, e.g. "0.1". */
  version: string;
  /** Technologies, shown as chips. */
  stack: string[];
  /** Path of the main file in the repository. */
  sourcePath: string;
  /** Whether the page has an API section to link to. */
  hasApi: boolean;
};

function HeaderLink({ href, icon, children, external }: { href: string; icon: IconName; children: React.ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="flex h-[30px] items-center gap-1.5 rounded-sm bg-surface-1 px-2.5 text-[13px] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Icon name={icon} className="size-[15px]" />
      {children}
    </a>
  );
}

/** Title block of an item page: status, version, lead, stack and links. */
export function ItemHeader({ item, title, lead, version, stack, sourcePath, hasApi }: ItemHeaderProps) {
  const t = useTranslations("item");
  const v0 = `https://v0.dev/chat/api/open?url=${encodeURIComponent(itemUrl(item.name))}`;
  return (
    <header>
      <div className="mb-3.5 flex items-center gap-2">
        {item.isNew && (
          <Badge variant="silver" className="text-[var(--ink-1)]">
            {t("new")}
          </Badge>
        )}
        <span className="text-xs text-[var(--faint)]">
          v{version} · <RelativeDate date={item.updatedAt} />
        </span>
        {item.pro && <Badge variant="silver">Pro</Badge>}
      </div>
      <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-[40px]">{title}</h1>
      <p className="mt-3 mb-[18px] max-w-[620px] text-base text-pretty text-muted-foreground">{lead}</p>
      <ul className="flex flex-wrap gap-1.5" aria-label={t("stack")}>
        {stack.map((tech) => (
          <li key={tech} className="rounded-sm bg-surface-1 px-2.5 py-1 text-xs text-muted-foreground">
            {tech}
          </li>
        ))}
      </ul>
      <div className="mt-[18px] flex flex-wrap gap-1.5">
        <HeaderLink href={`${GITHUB_URL}/blob/main/apps/www/${sourcePath}`} icon="github" external>
          Source
        </HeaderLink>
        {hasApi && (
          <HeaderLink href="#api" icon="book">
            API
          </HeaderLink>
        )}
        <HeaderLink href={v0} icon="spark" external>
          {t("openV0")}
        </HeaderLink>
      </div>
    </header>
  );
}

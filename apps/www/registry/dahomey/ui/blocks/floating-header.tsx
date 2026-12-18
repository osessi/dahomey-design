"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ChamferCta } from "@/components/dahomey/ui/chamfer-cta";
import { Diamond } from "@/components/dahomey/ui/diamond";
import { MobileMenu } from "@/components/dahomey/blocks/mobile-menu";
import { NavDropdown, type NavDropdownLink } from "@/components/dahomey/blocks/nav-dropdown";

export type HeaderLink = { label: string; href: string; current?: boolean };
export type HeaderMenu = { label: string; links: NavDropdownLink[] };

/**
 * A floating site header: the brand, a dropdown and links centred, a chamfered call to action.
 * Once the page scrolls it tightens and lifts onto a tint. Under 768 px of its own width the
 * links fold into the burger menu (the dropdown becomes a group of it). Sticky by default.
 */
export function FloatingHeader({
  brand,
  brandHref = "/",
  menu,
  links,
  cta,
  sticky = true,
  className,
}: {
  /** Logo or wordmark. */
  brand: ReactNode;
  brandHref?: string;
  /** One dropdown, shown first. */
  menu?: HeaderMenu;
  links: HeaderLink[];
  cta?: { label: string; href: string };
  sticky?: boolean;
  className?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const menuActive = Boolean(menu?.links.some((l) => l.current));

  return (
    <div className={cn("@container z-40 w-full px-3 pt-3", sticky && "sticky top-0", className)}>
      <header
        data-scrolled={scrolled ? "" : undefined}
        className="mx-auto flex h-14 max-w-[1120px] items-center gap-3 rounded-xl bg-[color-mix(in_srgb,var(--surface-1,var(--card))_0%,transparent)] pr-2 pl-4 transition-[max-width,background-color,height] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] data-[scrolled]:h-[52px] data-[scrolled]:max-w-[980px] data-[scrolled]:bg-[var(--surface-1,var(--card))] motion-reduce:transition-none"
      >
        <a href={brandHref} className="flex shrink-0 items-center gap-2 rounded-md text-foreground no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {brand}
        </a>
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] @3xl:block" />
        <nav aria-label="Principale" className="hidden min-w-0 flex-1 items-center justify-center gap-1 @3xl:flex">
          {menu ? <NavDropdown label={menu.label} links={menu.links} active={menuActive} /> : null}
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={link.current ? "page" : undefined}
              className="group/l relative inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[14px] text-muted-foreground no-underline outline-none transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-foreground motion-reduce:transition-none"
            >
              {link.current ? <Diamond size={5} /> : null}
              {link.label}
              <span
                aria-hidden="true"
                className="absolute right-2.5 bottom-1.5 left-2.5 h-px origin-right scale-x-0 bg-current transition-transform duration-[400ms] ease-[cubic-bezier(0.7,0,0.2,1)] group-hover/l:origin-left group-hover/l:scale-x-100 motion-reduce:transition-none"
              />
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 @3xl:ml-0">
          {cta ? (
            <ChamferCta href={cta.href} size="sm" className="hidden @md:inline-flex">
              {cta.label}
            </ChamferCta>
          ) : null}
          <MobileMenu
            className="@3xl:hidden"
            groups={[...(menu ? [{ title: menu.label, links: menu.links }] : []), { links }]}
            cta={cta}
          />
        </div>
      </header>
    </div>
  );
}

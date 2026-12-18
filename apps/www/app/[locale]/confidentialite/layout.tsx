import { SiteFrame } from "@/components/chrome/site-frame";

/** A page without the docs sidebar: the site's bar over it, its footer under it. */
export default function Layout({ children }: LayoutProps<"/[locale]/confidentialite">) {
  return (
    <SiteFrame>
      <div className="relative z-[1] flex flex-1 flex-col pt-20 max-sm:pt-14">{children}</div>
    </SiteFrame>
  );
}

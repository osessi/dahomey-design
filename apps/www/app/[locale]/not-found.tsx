import { NotFoundContent } from "@/components/chrome/not-found-content";
import { SiteFrame } from "@/components/chrome/site-frame";

/** Any unknown address, in the visitor's language, inside the site's bar and footer. */
export default function NotFound() {
  return (
    <SiteFrame>
      <NotFoundContent />
    </SiteFrame>
  );
}

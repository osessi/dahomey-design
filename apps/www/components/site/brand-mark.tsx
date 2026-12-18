import { cn } from "@/lib/utils";

/**
 * The Dahomey Design logo mark: the Ifa app icon (github.com/osessi/ifa, Apache-2.0, same
 * author), shown next to the « Dahomey » wordmark. Decorative: the link or text around it
 * carries the name.
 */
export function BrandMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    // A 96 px PNG for every use (up to 3× at 32 px): next/image would add nothing here.
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/ifa-96.png" width={size} height={size} alt="" aria-hidden="true" decoding="async" className={cn("shrink-0", className)} />
  );
}

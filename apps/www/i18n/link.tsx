"use client";

import { type ComponentProps, type FocusEvent, type MouseEvent, type TouchEvent, forwardRef, useCallback } from "react";
import { navigation } from "./base-navigation";

const { Link: IntlLink, useRouter } = navigation;
type Props = ComponentProps<typeof IntlLink>;

/**
 * The site's Link. Without an explicit `prefetch`, a link is prefetched on intent (pointer over it,
 * focus, touch) rather than as soon as it scrolls into view: pages with long lists of links
 * (sidebar, catalogue grids) no longer prefetch dozens of pages nobody opens, and the link the
 * reader is about to follow is still ready when the click lands. `prefetch` set by the caller wins.
 */
export const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ prefetch, onMouseEnter, onFocus, onTouchStart, ...props }, ref) {
  const router = useRouter();
  const onIntent = prefetch === undefined;
  const warm = useCallback(() => {
    // Same-site paths only (external URLs are plain anchors).
    if (typeof props.href === "string" && !props.href.startsWith("/")) return;
    router.prefetch(props.href as Parameters<typeof router.prefetch>[0], props.locale ? { locale: props.locale } : undefined);
  }, [router, props.href, props.locale]);
  return (
    <IntlLink
      ref={ref}
      {...props}
      prefetch={onIntent ? false : prefetch}
      onMouseEnter={(e: MouseEvent<HTMLAnchorElement>) => {
        if (onIntent) warm();
        onMouseEnter?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) => {
        if (onIntent) warm();
        onFocus?.(e);
      }}
      onTouchStart={(e: TouchEvent<HTMLAnchorElement>) => {
        if (onIntent) warm();
        onTouchStart?.(e);
      }}
    />
  );
});

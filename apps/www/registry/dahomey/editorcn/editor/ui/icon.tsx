/**
 * Éditeur riche (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { cn } from "./utils";

export type IconProps = React.HTMLAttributes<HTMLSpanElement>;

const Icon = React.forwardRef<HTMLSpanElement, IconProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "rte-bubble-btn-icon flex size-4 [&_svg]:size-full shrink-0 items-center justify-center",
        className
      )}
      {...props}
    />
  )
);
Icon.displayName = "Icon";

export { Icon };

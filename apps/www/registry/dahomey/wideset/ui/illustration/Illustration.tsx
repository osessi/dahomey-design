'use client';

/**
 * Illustration, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { ILLUSTRATION_ART } from './Illustration.art';
import type { IllustrationProps } from './Illustration.types';
import { illustrationToneVariants, illustrationVariants } from './Illustration.variants';

/**
 * A line drawing for an empty state, a first-run screen or an announcement: Figma's Illustration.
 * Decorative unless it gets a `title` (or an `aria-label`).
 */
export const Illustration = React.forwardRef<SVGSVGElement, IllustrationProps>(
  ({ illustration, size = 'lg', title, className, ...props }, ref) => {
    const titleId = React.useId();
    const art = ILLUSTRATION_ART[illustration][size];
    const named = Boolean(title || props['aria-label'] || props['aria-labelledby']);

    return (
      <svg
        ref={ref}
        data-slot="illustration"
        viewBox={`0 0 ${art.box} ${art.box}`}
        fill="none"
        role={named ? 'img' : undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-hidden={named ? undefined : true}
        focusable="false"
        {...props}
        className={cn(illustrationVariants({ size }), className)}
      >
        {title ? <title id={titleId}>{title}</title> : null}
        {art.paths.map((path, index) => (
          <path
            key={index}
            d={path.d}
            className={illustrationToneVariants({ tone: path.tone, stroke: Boolean(path.stroke) })}
            fillRule={path.evenodd ? 'evenodd' : undefined}
            clipRule={path.evenodd ? 'evenodd' : undefined}
            strokeWidth={path.stroke ? (path.width ?? 1) : undefined}
            strokeLinecap={path.stroke ? 'round' : undefined}
            strokeLinejoin={path.stroke ? 'round' : undefined}
            strokeMiterlimit={path.stroke ? 1.5 : undefined}
          />
        ))}
      </svg>
    );
  },
);

Illustration.displayName = 'Illustration';

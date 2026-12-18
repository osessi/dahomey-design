'use client';

/**
 * Sidebar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import { AppShellContext } from '../app-shell/AppShell.context';
import { SidebarContext } from './Sidebar.context';
import type { SidebarProps } from './Sidebar.types';
import {
  sidebarMotionVariants,
  sidebarSurfaceByDirection,
  sidebarVariants,
} from './Sidebar.variants';

const SidebarRoot = React.forwardRef<HTMLDivElement, SidebarProps>(
  (
    {
      defaultCollapsed,
      collapsed,
      onCollapsedChange,
      surface: surfaceProp,
      defaultMotion,
      id: idProp,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    // Inside an AppShell the sidebar takes the surface of the app's direction; its own
    // `surface` prop wins.
    const direction = React.useContext(AppShellContext)?.direction;
    const surface = surfaceProp ?? (direction ? sidebarSurfaceByDirection[direction] : 'page');
    const [internalCollapsed, setInternalCollapsed] = React.useState(!!defaultCollapsed);
    const isControlled = collapsed !== undefined;
    const isCollapsed = isControlled ? !!collapsed : internalCollapsed;
    const generatedId = React.useId();
    const sidebarId = idProp ?? generatedId;

    const toggle = React.useCallback(() => {
      const next = !isCollapsed;

      if (!isControlled) {
        setInternalCollapsed(next);
      }

      onCollapsedChange?.(next);
    }, [isControlled, onCollapsedChange, isCollapsed]);

    const contextValue = React.useMemo(
      () => ({ isCollapsed, toggle, motion, sidebarId }),
      [isCollapsed, toggle, motion, sidebarId],
    );

    return (
      <SidebarContext.Provider value={contextValue}>
        <div
          ref={ref}
          id={sidebarId}
          data-slot="sidebar"
          data-state={isCollapsed ? 'collapsed' : 'expanded'}
          className={cn(
            sidebarVariants({
              collapsed: isCollapsed,
              surface,
            }),
            sidebarMotionVariants({ enabled: motion }),
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </SidebarContext.Provider>
    );
  },
);

SidebarRoot.displayName = 'Sidebar';

export { SidebarRoot };

'use client';

/**
 * Agent sessions, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): keyboard keys (a key chip, and a shortcut as a row of them); Wideset has no Kbd / shortcut component, so the key is the box of Button `xs` Border drawn by hand.
import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { CornerDownLeftIcon } from "../../lib/icons";
import { cn } from '../../lib/utils';
import { useSyncExternalStore } from 'react';

const never = () => () => {};
const apple = () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl');

/**
 * ⌘ on Apple keyboards, Ctrl elsewhere. The server, which has no keyboard, renders Ctrl and the
 * browser corrects it after hydration, so a server-rendered page does not mismatch.
 */
export const useModifier = () => useSyncExternalStore(never, apple, () => 'Ctrl');

/** Keys drawn as a glyph rather than spelled out. */
const GLYPHS: Record<string, RemixiconComponentType> = { Enter: CornerDownLeftIcon };

/**
 * A key as a `kbd`, 24px high, copied from the command palette's hints. An icon key names itself
 * for screen readers.
 */
export function Key({
  icon: Icon,
  name,
  children,
}: {
  icon?: RemixiconComponentType;
  name?: string;
  children?: string;
}) {
  return (
    <kbd
      className={cn(
        'font-ws-body border-ws-dynamic-secondary-default bg-ws-static-highlight-subtle shadow-ws-controls-control rounded-ws-control-md h-ws-12 typography-caption-strong-md text-ws-dynamic-secondary-default flex shrink-0 items-center justify-center border',
        Icon || children?.length === 1 ? 'min-w-ws-12' : 'px-ws-5',
      )}
    >
      {Icon ? (
        <>
          <Icon aria-hidden="true" className="size-ws-8 shrink-0" />
          <span className="sr-only">{name}</span>
        </>
      ) : (
        children
      )}
    </kbd>
  );
}

/**
 * A shortcut as the keys pressed together, on the right of a menu row. The keys are text in the
 * row, so a screen reader reads them after its label.
 */
export function Shortcut({ keys }: { keys: string[] }) {
  return (
    <span className="gap-ws-2 flex">
      {keys.map((key) =>
        GLYPHS[key] ? <Key key={key} icon={GLYPHS[key]} name={key} /> : <Key key={key}>{key}</Key>,
      )}
    </span>
  );
}

'use client';

/**
 * Goals, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): page header (title, a line of description, the action on the right); no PageHeader in Wideset.
import { PlusIcon } from "../../lib/icons";
import { Button } from '../../ui/button/Button';

type PageHeaderProps = {
  /** What the goals cover, in words: the quarter, its days and what is left of it. */
  summary: string;
  onNewGoal: () => void;
  /** While the dialog holds the filled button: New goal steps back to a bordered one. */
  quiet?: boolean;
};

/** The page's title, the quarter its goals cover, and the screen's one filled button. */
export function PageHeader({ summary, onNewGoal, quiet }: PageHeaderProps) {
  return (
    <header className="gap-ws-12 flex flex-wrap items-center justify-between">
      <div className="gap-ws-2 flex min-w-0 flex-col">
        <h1 className="typography-title-md text-ws-static-strong">Goals</h1>
        <p className="typography-body-md text-ws-static-subtle tabular-nums">{summary}</p>
      </div>
      <Button
        size="sm"
        variant={quiet ? 'secondary' : 'primary'}
        preset={quiet ? 'border' : 'filled'}
        onClick={onNewGoal}
      >
        <Button.Icon icon={PlusIcon} />
        New goal
      </Button>
    </header>
  );
}

'use client';

/**
 * Code editor, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CircleCheckIcon, CircleXIcon } from "../../lib/icons";
import { cn } from '../../lib/utils';
import { Tabs } from '../../ui/tabs/Tabs';

import { type FileProblem, ProblemList } from './problem-list';
import { TestOutput } from './test-output';
import type { TestRun } from './test-run';

export type OutputTab = 'output' | 'problems';

type OutputPanelProps = {
  tab: OutputTab;
  onTabChange: (tab: OutputTab) => void;
  run?: TestRun;
  running: boolean;
  problems: FileProblem[];
  onReveal: (item: FileProblem) => void;
};

/** The last run's verdict, in its judgement's colour, announced when it changes. */
function RunStatus({ run, running }: { run?: TestRun; running: boolean }) {
  const passed = run?.status === 'passed';
  const Icon = passed ? CircleCheckIcon : CircleXIcon;
  return (
    <p
      aria-live="polite"
      className="typography-label-sm text-ws-static-base gap-ws-3 flex items-center"
    >
      {run && !running && (
        <>
          <Icon
            aria-hidden="true"
            className={cn(
              'size-ws-9 shrink-0',
              passed ? 'text-ws-semantic-positive' : 'text-ws-semantic-negative',
            )}
          />
          {run.status === 'passed'
            ? `Test passed in ${run.ms} ms`
            : 'Test failed on a syntax error'}
        </>
      )}
    </p>
  );
}

/**
 * The panel under the editor, split from it by a line: a test run's output and the code's
 * problems, as two tabs without counts (the wavy marks in the code already say where to look).
 * The last run's verdict sits at the end of the tab row, so it shows from either tab. It is as
 * tall as what it has to say, up to 15rem, where its content scrolls: before a run it is one
 * line and the editor keeps the room; a run's output opens it.
 */
export function OutputPanel({
  tab,
  onTabChange,
  run,
  running,
  problems,
  onReveal,
}: OutputPanelProps) {
  return (
    <Tabs
      value={tab}
      onValueChange={(value) => onTabChange(value as OutputTab)}
      divider={false}
      className="border-ws-static-base max-h-[15rem] shrink-0 border-t"
    >
      {/* The tabs share their row with the verdict, so the row draws the line, not the list. */}
      <div className="border-ws-static-subtle px-ws-9 gap-ws-9 flex items-center justify-between border-b">
        <Tabs.List aria-label="Test output and problems">
          <Tabs.Item value="output">
            <Tabs.Label>Output</Tabs.Label>
          </Tabs.Item>
          <Tabs.Item value="problems">
            <Tabs.Label>Problems</Tabs.Label>
          </Tabs.Item>
        </Tabs.List>
        <RunStatus run={run} running={running} />
      </div>
      <Tabs.Content value="output" className="ws-scrollbar min-h-0 flex-1 overflow-y-auto">
        <div className="px-ws-9 py-ws-7">
          <TestOutput run={run} running={running} />
        </div>
      </Tabs.Content>
      <Tabs.Content value="problems" className="ws-scrollbar min-h-0 flex-1 overflow-y-auto">
        <div className="px-ws-9 py-ws-5">
          <ProblemList problems={problems} onReveal={onReveal} />
        </div>
      </Tabs.Content>
    </Tabs>
  );
}

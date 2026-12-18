'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): the state of a chat or session as one small mark at the end of its sidebar row (working, needs you, paused, unread, a pull request, failed); Wideset has no spinner, and StatusBadge is a labelled badge.
import { CircleAlertIcon, CirclePauseIcon, CircleXIcon, GitPullRequestIcon, LoaderCircleIcon } from "../../lib/icons";

import type { Thread } from './model';

/**
 * One mark per row, each a different shape, so the state reads without its colour: a spinner
 * while the agent works, the notice sign when it waits for you, a grey pause when it stands
 * still by itself (a limit reached, stopped by you), Figma's unread dot for an answer not yet
 * read, the negative sign when it failed. A session with a pull request shows it with the review
 * comments still open. Every mark has its name for screen readers.
 */
export function ThreadMark({ thread, working }: { thread: Thread; working: boolean }) {
  const state = working ? 'working' : thread.state;

  if (state === 'working') {
    return (
      <>
        <LoaderCircleIcon aria-hidden className="size-ws-8 motion-safe:animate-spin" />
        <span className="sr-only">Working</span>
      </>
    );
  }
  if (state === 'needs-you') {
    return (
      <CircleAlertIcon
        role="img"
        aria-label="Needs you"
        className="size-ws-8 text-ws-semantic-notice"
      />
    );
  }
  if (state === 'failed') {
    return (
      <CircleXIcon
        role="img"
        aria-label="Failed"
        className="size-ws-8 text-ws-semantic-negative"
      />
    );
  }
  if (state === 'paused') {
    return <CirclePauseIcon role="img" aria-label="Paused" className="size-ws-8" />;
  }
  if (thread.pullRequest) {
    const { number, comments } = thread.pullRequest;
    return (
      <span className="gap-ws-2 flex items-center">
        <GitPullRequestIcon aria-hidden className="size-ws-8" />
        <span className="sr-only">Pull request {number}, open comments:</span>
        {comments}
      </span>
    );
  }
  if (state === 'unread') {
    return (
      <span className="bg-ws-non-semantic-indigo-strong rounded-ws-control-full size-ws-4 mx-ws-2">
        <span className="sr-only">Unread</span>
      </span>
    );
  }
  return null;
}

'use client';

/**
 * Recording, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): a voice note's playback row (play, how far, length); Wideset has no audio player.
import { PauseFilledIcon, PlayFilledIcon } from "../../lib/icons";
import { IconButton } from '../../ui/button/IconButton';
import { ProgressBar } from '../../ui/progress-bar/ProgressBar';

import { formatClock } from './format';
import { usePlayback } from './use-playback';

/**
 * A voice note in the comments, kept to one row: play, a 4px bar of how far it has played, and
 * its length (the time played while it plays). It has its own clock, apart from the call's.
 */
export function VoiceNote({ duration }: { duration: number }) {
  const { time, playing, toggle } = usePlayback(duration);
  const elapsed = Math.min(time, duration);

  return (
    <div className="gap-ws-5 flex items-center">
      <IconButton
        icon={playing ? PauseFilledIcon : PlayFilledIcon}
        variant="secondary"
        preset="border"
        size="xs"
        aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        onClick={toggle}
      />
      <ProgressBar
        value={elapsed}
        max={duration}
        aria-label="Voice note"
        aria-valuetext={`${formatClock(elapsed)} of ${formatClock(duration)}`}
      />
      <span className="typography-label-sm text-ws-static-subtle shrink-0 tabular-nums">
        {formatClock(playing ? elapsed : duration)}
      </span>
    </div>
  );
}

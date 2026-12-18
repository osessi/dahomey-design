'use client';

/**
 * Assistant, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ThumbsDownFilledIcon, ThumbsDownIcon, ThumbsUpFilledIcon, ThumbsUpIcon } from "../../lib/icons";
import { IconButton } from '../../ui/button/IconButton';

type AnswerFeedbackProps = {
  rating?: 'up' | 'down';
  onRate: (rating?: 'up' | 'down') => void;
};

/**
 * A quiet thumbs up and down under an answer: ghost, grey, the smallest size, so it is there to
 * use and never competes with the answer. A second press takes the rating back.
 */
export function AnswerFeedback({ rating, onRate }: AnswerFeedbackProps) {
  return (
    <div role="group" aria-label="Rate this answer" className="gap-ws-2 -ml-ws-3 flex">
      <IconButton
        icon={rating === 'up' ? ThumbsUpFilledIcon : ThumbsUpIcon}
        variant="secondary"
        preset="ghost"
        size="xs"
        aria-label="Helpful"
        aria-pressed={rating === 'up'}
        onClick={() => onRate(rating === 'up' ? undefined : 'up')}
      />
      <IconButton
        icon={rating === 'down' ? ThumbsDownFilledIcon : ThumbsDownIcon}
        variant="secondary"
        preset="ghost"
        size="xs"
        aria-label="Not helpful"
        aria-pressed={rating === 'down'}
        onClick={() => onRate(rating === 'down' ? undefined : 'down')}
      />
    </div>
  );
}

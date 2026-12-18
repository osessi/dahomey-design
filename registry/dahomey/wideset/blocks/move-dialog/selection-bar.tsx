'use client';

/**
 * Move dialog, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArchiveIcon, DownloadIcon, FolderInputIcon } from "../../lib/icons";
import { ActionBar } from '../../ui/action-bar/ActionBar';
import { Button } from '../../ui/button/Button';

type SelectionBarProps = {
  count: number;
  onClear: () => void;
  onDownload: () => void;
  onMove: () => void;
  onArchive: () => void;
};

/**
 * What can be done to every selected file at once, floating over the page while anything is
 * selected: take it, put it somewhere, or put it away. Move opens the dialog.
 */
export function SelectionBar({ count, onClear, onDownload, onMove, onArchive }: SelectionBarProps) {
  return (
    <ActionBar
      isOpen={count > 0}
      amountSelected={count}
      onClose={onClear}
      closeAriaLabel="Clear selection"
    >
      <Button variant="secondary" preset="border" size="sm" onClick={onDownload}>
        <Button.Icon icon={DownloadIcon} />
        Download
      </Button>
      <Button variant="secondary" preset="border" size="sm" onClick={onMove}>
        <Button.Icon icon={FolderInputIcon} />
        Move
      </Button>
      <Button variant="secondary" preset="border" size="sm" onClick={onArchive}>
        <Button.Icon icon={ArchiveIcon} />
        Archive
      </Button>
    </ActionBar>
  );
}

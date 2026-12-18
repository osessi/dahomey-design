'use client';

/**
 * Lesson, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): a file to download, with its download; FileItem is an upload row (a grey fill or no frame, a remove button, no slot for another action).
import { DownloadIcon } from "../../lib/icons";
import { FileItem } from '../../ui/file-upload/FileItem';
import { IconButton } from '../../ui/button/IconButton';

import type { Resource } from './data';

/**
 * A file that comes with the lesson: Wideset's file row for what it is and how big, in a
 * bordered frame like every box on the white page, with the one thing to do with it beside it.
 */
export function ResourceFile({ file }: { file: Resource }) {
  return (
    <div className="border-ws-static-base rounded-ws-container-sm gap-ws-5 py-ws-5 pr-ws-5 pl-ws-7 flex items-center border">
      <FileItem variant="uncontained" className="min-w-0 flex-1">
        <FileItem.Thumbnail name={file.name} />
        <FileItem.Title>{file.name}</FileItem.Title>
        <FileItem.Description>{file.size}</FileItem.Description>
      </FileItem>
      <IconButton
        icon={DownloadIcon}
        variant="secondary"
        preset="ghost"
        size="sm"
        aria-label={`Download ${file.name}`}
      />
    </div>
  );
}

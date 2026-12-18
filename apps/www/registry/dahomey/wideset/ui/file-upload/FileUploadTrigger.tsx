'use client';

/**
 * FileUpload, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PlusIcon } from "../../lib/icons";

import { Button } from '../button/Button';
import type { FileUploadTriggerProps } from './FileUpload.types';

/** The compact trigger: a secondary button that opens the file picker. Figma's `File Upload` `Type=Button`. */
export const FileUploadTrigger = ({
  disabled = false,
  onBrowse,
  label,
  defaultMotion,
}: FileUploadTriggerProps) => (
  <Button
    data-slot="file-upload-trigger"
    variant="secondary"
    preset="border"
    size="sm"
    disabled={disabled}
    onClick={onBrowse}
    type="button"
    defaultMotion={defaultMotion}
  >
    <Button.Icon icon={PlusIcon} />
    {label ?? 'Upload'}
  </Button>
);

FileUploadTrigger.displayName = 'FileUpload.Trigger';

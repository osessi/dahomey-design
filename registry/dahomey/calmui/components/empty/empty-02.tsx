/**
 * Outline Empty, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UploadIcon } from "lucide-react";

import { Button } from "@/components/dahomey/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../primitives/empty";

export default function EmptyOutlineDemo() {
  return (
    <Empty className="max-w-md border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <UploadIcon />
        </EmptyMedia>
        <EmptyTitle>Upload files</EmptyTitle>
        <EmptyDescription>
          Drag and drop files here, or browse your device. PDF, PNG, JPG and
          DOCX up to 25 MB each.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          Browse files
        </Button>
      </EmptyContent>
    </Empty>
  );
}

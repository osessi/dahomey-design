/**
 * Upload Cloud, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UploadCloud } from "./upload-cloud";

export default function UploadCloudDemo() {
  return (
    <UploadCloud
      description="PDF, PNG or CSV, up to 25 MB each."
      fileName="q3-brief.pdf"
      fileSize="2.4 MB"
      fileType="PDF"
      hue="sky"
      title="Drop files to upload"
    />
  );
}

"use client";

import { PdfViewer } from "@/components/dahomey/sign/pdf-viewer";

// Any PDF URL or bytes. This one is a two-page sample.
export default function PdfViewerDemo() {
  return <PdfViewer src="/signature/accord-de-prestation.pdf" name="accord-de-prestation.pdf" className="w-full" viewportClassName="h-[520px]" />;
}

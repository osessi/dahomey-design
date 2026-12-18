"use client";

/**
 * Schema Viewer demo, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SchemaViewer } from "@/registry/dahomey/elements/schema-viewer";

const sampleSchema = {
  title: "User",
  description: "A user in the system",
  type: "object",
  required: ["id", "email"],
  properties: {
    id: {
      type: "string",
      format: "uuid",
      description: "Unique identifier",
    },
    email: {
      type: "string",
      format: "email",
      description: "User email address",
    },
    name: {
      type: "string",
      minLength: 1,
      maxLength: 100,
    },
    age: {
      type: "integer",
      minimum: 0,
      maximum: 150,
    },
    roles: {
      type: "array",
      items: {
        type: "string",
        enum: ["admin", "user", "guest"],
      },
    },
  },
};

export default function SchemaViewerDemo() {
  return (
    <div className="w-full max-w-xl p-4">
      <SchemaViewer schema={sampleSchema} showExamples />
    </div>
  );
}

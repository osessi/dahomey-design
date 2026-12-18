"use client";

/**
 * Input demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Input } from "@/registry/dahomey/neobrutal/input";

export default function InputDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <label htmlFor="invite-email" className="text-sm font-bold leading-none select-none">
        Invite by email
      </label>
      <Input
        id="invite-email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="name@example.com"
        aria-describedby="invite-email-help"
      />
      <p id="invite-email-help" className="text-sm text-foreground/70">
        An invitation is sent only after the form is submitted.
      </p>
    </div>
  );
}

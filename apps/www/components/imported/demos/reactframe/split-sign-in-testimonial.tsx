"use client";

/**
 * Split Sign In with Testimonial demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SplitSignInTestimonial } from "@/registry/dahomey/reactframe/split-sign-in-testimonial/split-sign-in-testimonial";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 720 }}>
      <SplitSignInTestimonial />
    </div>
  );
}

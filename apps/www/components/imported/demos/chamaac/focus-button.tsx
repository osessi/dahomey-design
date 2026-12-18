"use client";

/**
 * Focus Button demo, from Chamaac (https://chamaac.com).
 * Copyright (c) 2026 Amarnath. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import FocusButton from "@/registry/dahomey/chamaac/focus-button/focus-button"

const FocusButtonDemo = () => {
  return (
    <div className="flex items-center justify-center p-6">
      <FocusButton onClick={() => console.log("Clicked!")}>
        Contact us
      </FocusButton>
    </div>
  );
};



export default FocusButtonDemo

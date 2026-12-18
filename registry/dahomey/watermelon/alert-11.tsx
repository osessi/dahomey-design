/**
 * Alerte à liseré, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UserCheck as FaUserCheck } from "lucide-react";

import { Alert, AlertTitle } from './primitives/alert';

const Alert11 = () => {
  return (
    <Alert className="rounded-md border-l-10 border-brand-3 bg-brand-3/10 text-brand-3">
      <FaUserCheck className="size-4" />
      <AlertTitle>Welcome aboard! Your request is approved.</AlertTitle>
    </Alert>
  );
};

export default Alert11;

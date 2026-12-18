/**
 * Alerte simple, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CircleAlert as MdError } from "lucide-react";

import { Alert, AlertTitle } from './primitives/alert';

const Alert1 = () => {
  return (
    <Alert>
      <MdError size="1em" />
      <AlertTitle className="flex-1">You have a new message!</AlertTitle>
    </Alert>
  );
};

export default Alert1;

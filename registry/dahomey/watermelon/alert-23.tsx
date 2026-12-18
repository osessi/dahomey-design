/**
 * Alerte d'état teintée, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Alert,
  AlertTitle,
  AlertDescription,
} from './primitives/alert';
import { Rosette as FaCheckCircle } from "./kit/rosette";

const Alert23 = () => {
  return (
    <Alert className="border-none bg-brand-3/10 text-brand-3">
      <FaCheckCircle className="size-4" />
      <AlertTitle>Upload completed</AlertTitle>
      <AlertDescription className="text-brand-3/80">
        Your file has been added successfully and is ready to use.
      </AlertDescription>
    </Alert>
  );
};

export default Alert23;

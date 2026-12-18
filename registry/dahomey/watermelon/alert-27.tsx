/**
 * Alerte d'état pleine, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Alert,
  AlertTitle,
  AlertDescription,
} from './primitives/alert';
import { Rosette as FaCheckCircle } from "./kit/rosette";

const Alert27 = () => {
  return (
    <Alert className="border-none bg-brand-3 text-background">
      <FaCheckCircle className="size-4" />
      <AlertTitle>Preferences saved</AlertTitle>
      <AlertDescription className="text-background/80">
        Your settings have been updated and applied successfully.
      </AlertDescription>
    </Alert>
  );
};

export default Alert27;

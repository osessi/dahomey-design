/**
 * Alerte d'état à contour, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Alert,
  AlertTitle,
  AlertDescription,
} from './primitives/alert';
import { Rosette as FaCheckCircle } from "./kit/rosette";
const Alert19 = () => {
  return (
    <Alert className="border-brand-3 bg-brand-3/10 text-brand-3">
      <FaCheckCircle size="1em" />
      <AlertTitle>Order placed successfully</AlertTitle>
      <AlertDescription className="text-brand-3/80">
        Your order has been confirmed and is being processed.
      </AlertDescription>
    </Alert>
  );
};

export default Alert19;

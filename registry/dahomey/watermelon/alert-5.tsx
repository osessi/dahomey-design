/**
 * Alerte à vignette d'icône, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileWarning as TbFileAlert } from "lucide-react";

import { Alert, AlertTitle } from './primitives/alert';

const Alert5 = () => {
  return (
    <Alert className="flex items-stretch rounded-none p-0">
      <div className="bg-destructive/20 text-destructive border-destructive/20 flex items-center rounded-none border border-r p-2">
        <TbFileAlert className="size-4" />
      </div>
      <AlertTitle className="p-3">This file may harm your system!</AlertTitle>
    </Alert>
  );
};

export default Alert5;

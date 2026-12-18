/**
 * Liste verrouillée, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { Label } from '@/components/dahomey/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/dahomey/select';

const Select19 = () => {
  const id = useId();

  return (
    <div className="w-full max-w-xs space-y-2 opacity-60">
      <Label htmlFor={id} className="text-muted-foreground">
        Transfer Protocol (Locked)
      </Label>
      <Select defaultValue="v2" disabled>
        <SelectTrigger 
          id={id} 
          className="w-full rounded-xl border-border bg-surface-1 shadow-none cursor-not-allowed"
        >
          <SelectValue placeholder="System protocol" />
        </SelectTrigger>
        <SelectContent sideOffset={4} className="rounded-xl border-border bg-surface-1 p-1">
          <SelectItem value="v1.1" className="rounded-lg">HTTP/1.1 Standard</SelectItem>
          <SelectItem value="v2" className="rounded-lg">HTTP/2 Binary</SelectItem>
          <SelectItem value="v3" className="rounded-lg">HTTP/3 QUIC</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default Select19;

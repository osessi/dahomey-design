/**
 * p-card-3, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Badge } from "../ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

export default function Particle() {
  return (
    <Card className="w-80" variant="outlined">
      <CardHeader>
        <CardTitle>Pro Plan</CardTitle>
        <CardDescription>Billed monthly</CardDescription>
        <CardAction>
          <Badge variant="success">Active</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          Includes priority support, custom domains, and team analytics.
        </p>
      </CardContent>
    </Card>
  );
}

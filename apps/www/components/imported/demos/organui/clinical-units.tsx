"use client"

/**
 * Clinical units demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { Field, FieldGroup, FieldLabel } from "@/registry/dahomey/organui/ui/field"
import { Input } from "@/components/dahomey/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "./kit-native-select"
import {
  analytes,
  analyteUnit,
  convertAnalyte,
  roundTo,
  type Analyte,
} from "@/registry/dahomey/organui/clinical-units/clinical-units"

export function Example() {
  const [analyte, setAnalyte] = useState<Analyte>("glucose")
  const [value, setValue] = useState(100)
  const si = convertAnalyte(analyte, value, "conventional", "si")
  return (
    <div className="flex w-full flex-col gap-6">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="units-analyte">Analyte</FieldLabel>
          <NativeSelect
            id="units-analyte"
            value={analyte}
            onChange={(event) => setAnalyte(event.target.value as Analyte)}
          >
            {Object.entries(analytes).map(([key, { name }]) => (
              <NativeSelectOption key={key} value={key}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="units-value">
            Value ({analyteUnit(analyte, "conventional")})
          </FieldLabel>
          <Input
            id="units-value"
            type="number"
            min={0}
            step="any"
            value={value}
            onChange={(event) => setValue(event.target.valueAsNumber || 0)}
          />
        </Field>
      </FieldGroup>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        <span className="text-2xl font-semibold text-foreground tabular-nums">
          {roundTo(si, 2)}
        </span>{" "}
        {analyteUnit(analyte, "si")}
      </p>
    </div>
  )
}

export default Example;

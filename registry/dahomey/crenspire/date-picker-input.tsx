"use client"

/**
 * Date Picker Input, from Glass UI (Crenspire) (https://glass-ui.crenspire.com).
 * Glass UI by Crenspire Technologies, declared under the MIT License in the README of github.com/crenspire/glass-ui.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./button"
import { Calendar } from "./calendar"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import type { LiquidProps } from "./lib/material"

export interface DatePickerInputProps extends Omit<React.ComponentProps<"input"> & LiquidProps, "value" | "onChange"> {
  value?: Date
  onChange?: (date: Date | undefined) => void
  placeholder?: string
  /** Opens the calendar on first render, without taking the focus. */
  defaultOpen?: boolean
  variant?: "liquid" | "default"
}

const DatePickerInput = React.forwardRef<HTMLInputElement, DatePickerInputProps>(
  ({ className, value, onChange, placeholder = "Pick a date", defaultOpen = false, variant, material, tint, glass, webgl }, ref) => {
    const [open, setOpen] = React.useState(defaultOpen)
    
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant={variant}
            material={material}
            tint={tint}
            glass={glass}
            webgl={webgl}
            className={cn(
              "w-full justify-start text-left font-normal",
              !value && "text-muted-foreground",
              className
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value ? format(value, "PPP") : <span>{placeholder}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent onOpenAutoFocus={(event) => defaultOpen && !value && event.preventDefault()} className="w-auto p-0" variant={variant === "default" ? "default" : undefined}>
          <Calendar
            mode="single"
            selected={value}
            onSelect={(date) => {
              onChange?.(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    )
  }
)
DatePickerInput.displayName = "DatePickerInput"

export { DatePickerInput }


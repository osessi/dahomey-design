/**
 * Step Wizard, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { Locale } from "./kit/locale"
import { Input } from "../ui/input"
import { OptionPicker } from "../ui/option-picker"
import { StepWizard, StepWizardStep } from "../ui/step-wizard"

const text = {
  en: {
    labels: undefined,
    q1: "What are you planning?",
    q1d: "Next stays locked until you pick an option.",
    q1Options: [
      { value: "trip", label: "A trip", description: "A few days away" },
      { value: "party", label: "A party", description: "Friends and music" },
      {
        value: "course",
        label: "A course",
        description: "Learn something new",
      },
    ],
    q2: "How many people?",
    q2Options: [
      { value: "1", label: "Just me" },
      { value: "2-4", label: "2–4" },
      { value: "5+", label: "5 or more" },
    ],
    q3: "How should we call you?",
    q3d: "At least two letters: the minlength attribute checks it.",
    q3Placeholder: "Your name",
    q4: "All set",
    q4d: "Finish submits the form. Here it is a dialog form, so nothing is sent.",
  },
  
}

/** Server component: the whole wizard works with JavaScript turned off */
export function StepWizardNativeDemo({ locale }: { locale: Locale }) {
  const t = text[locale]
  return (
    <form
      method="dialog"
      className="w-full max-w-md rounded-xl bg-card p-6 text-card-foreground"
    >
      <StepWizard transition="slide" labels={t.labels}>
        <StepWizardStep title={t.q1} description={t.q1d} headingAs="h3">
          <OptionPicker
            aria-label={t.q1}
            variant="tiles"
            name="plan"
            required
            options={t.q1Options}
          />
        </StepWizardStep>
        <StepWizardStep title={t.q2} headingAs="h3">
          <OptionPicker
            aria-label={t.q2}
            variant="segment"
            name="people"
            defaultValue="2-4"
            options={t.q2Options}
          />
        </StepWizardStep>
        <StepWizardStep title={t.q3} description={t.q3d} headingAs="h3">
          <Input
            aria-label={t.q3}
            name="name"
            required
            minLength={2}
            placeholder={t.q3Placeholder}
          />
        </StepWizardStep>
        <StepWizardStep title={t.q4} description={t.q4d} headingAs="h3" />
      </StepWizard>
    </form>
  )
}

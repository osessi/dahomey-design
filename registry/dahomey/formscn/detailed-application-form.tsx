"use client";

/**
 * Candidature en trois étapes, from FormsCN (https://www.formscn.space).
 * By the author of https://github.com/AbdullahMukadam/formscn, who declares it MIT in README.md (commit 14782c5b, read 2026-12-24); the repository holds no licence file and names no copyright holder.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/dahomey/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/dahomey/card";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { toast } from "@/components/dahomey/toast";
import { cn } from "@/lib/utils";
import { Progress } from "./progress";
import { Textarea } from "@/components/dahomey/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/dahomey/select";
import { RadioGroup, RadioGroupItem } from "@/components/dahomey/radio-group";

const formSchema = z.object({
  fullName: z.string().min(2, "Name required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional().or(z.literal("")),
  currentRole: z.string().min(2, "Role required"),
  experienceYears: z.string().min(1, "Required"),
  skills: z.string().min(10, "List some skills"),
  portfolioUrl: z.string().optional().or(z.literal("")),
  availability: z.enum(["immediate", "two-weeks", "one-month"]),
  comments: z.string().optional().or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

export function DetailedApplicationForm({ onSubmit: send }: { onSubmit?: (data: FormValues) => void | Promise<void> }) {
  const uid = useId();
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [
  {
    "id": "contact",
    "title": "Contact Info",
    "description": "How can we reach you?",
    "fields": [
      "fullName",
      "email",
      "phone"
    ]
  },
  {
    "id": "experience",
    "title": "Experience",
    "description": "Your professional background",
    "fields": [
      "currentRole",
      "experienceYears",
      "skills"
    ]
  },
  {
    "id": "additional",
    "title": "Additional Info",
    "description": "Almost there",
    "fields": [
      "portfolioUrl",
      "availability",
      "comments"
    ]
  }
];

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      currentRole: "",
      experienceYears: "",
      skills: "",
      portfolioUrl: "",
      availability: "immediate",
      comments: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (data: FormValues) => {
    await send?.(data);
    toast.success("Form submitted successfully!");
  };

  const nextStep = async () => {
    const fields = steps[currentStep].fields;
    const output = await form.trigger(fields as (keyof FormValues)[]);
    if (output) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Your application</CardTitle>
        <CardDescription>Three short steps before you send it.</CardDescription>
        
        {/* Stepper */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-muted-foreground">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="font-medium">
              {steps[currentStep].title}
            </span>
          </div>
          <Progress aria-label="Progress" value={((currentStep + 1) / steps.length) * 100} className="h-2" />
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          
        {currentStep === 0 && (
          <div className="space-y-4 transition duration-200 starting:translate-x-2 starting:opacity-0 motion-reduce:transition-none">
                      <div className="space-y-2">
            <Label htmlFor={`${uid}-fullName`}>Full Name</Label>
            <Input
              id={`${uid}-fullName`}
              type="text"
              placeholder=""
              aria-invalid={Boolean(form.formState.errors.fullName)}
              aria-describedby={form.formState.errors.fullName ? `${uid}-fullName-error` : undefined}
              {...form.register("fullName")}
            />
            {form.formState.errors.fullName && (
            <p id={`${uid}-fullName-error`} className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-email`}>Email Address</Label>
            <Input
              id={`${uid}-email`}
              type="email"
              placeholder=""
              aria-invalid={Boolean(form.formState.errors.email)}
              aria-describedby={form.formState.errors.email ? `${uid}-email-error` : undefined}
              {...form.register("email")}
            />
            {form.formState.errors.email && (
            <p id={`${uid}-email-error`} className="text-sm text-destructive">{form.formState.errors.email.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-phone`}>Phone Number</Label>
            <Input id={`${uid}-phone`} type="tel" autoComplete="tel" placeholder="+229 01 97 00 00 00" {...form.register("phone")} />
            {form.formState.errors.phone && (
            <p id={`${uid}-phone-error`} className="text-sm text-destructive">{form.formState.errors.phone.message}</p>
          )}
          </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-4 transition duration-200 starting:translate-x-2 starting:opacity-0 motion-reduce:transition-none">
                      <div className="space-y-2">
            <Label htmlFor={`${uid}-currentRole`}>Current Role</Label>
            <Input
              id={`${uid}-currentRole`}
              type="text"
              placeholder=""
              aria-invalid={Boolean(form.formState.errors.currentRole)}
              aria-describedby={form.formState.errors.currentRole ? `${uid}-currentRole-error` : undefined}
              {...form.register("currentRole")}
            />
            {form.formState.errors.currentRole && (
            <p id={`${uid}-currentRole-error`} className="text-sm text-destructive">{form.formState.errors.currentRole.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-experienceYears`}>Years of Experience</Label>
            <Controller
              control={form.control}
              name="experienceYears"
              render={({ field }) => (
                <Select items={[{ value: "0-2", label: "0-2 years" }, { value: "3-5", label: "3-5 years" }, { value: "5+", label: "5+ years" }]} onValueChange={field.onChange} value={field.value || null}>
                  <SelectTrigger className="w-full" id={`${uid}-experienceYears`}>
                    <SelectValue placeholder="Select an option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-2">0-2 years</SelectItem>
                    <SelectItem value="3-5">3-5 years</SelectItem>
                    <SelectItem value="5+">5+ years</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {form.formState.errors.experienceYears && (
            <p id={`${uid}-experienceYears-error`} className="text-sm text-destructive">{form.formState.errors.experienceYears.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-skills`}>Key Skills</Label>
            <Textarea
              id={`${uid}-skills`}
              placeholder="Research, prototyping, writing…"
              aria-invalid={Boolean(form.formState.errors.skills)}
              aria-describedby={form.formState.errors.skills ? `${uid}-skills-error` : undefined}
              {...form.register("skills")}
            />
            {form.formState.errors.skills && (
            <p id={`${uid}-skills-error`} className="text-sm text-destructive">{form.formState.errors.skills.message}</p>
          )}
          </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4 transition duration-200 starting:translate-x-2 starting:opacity-0 motion-reduce:transition-none">
                      <div className="space-y-2">
            <Label htmlFor={`${uid}-portfolioUrl`}>Portfolio URL</Label>
            <Input
              id={`${uid}-portfolioUrl`}
              type="url"
              placeholder=""
              aria-invalid={Boolean(form.formState.errors.portfolioUrl)}
              aria-describedby={form.formState.errors.portfolioUrl ? `${uid}-portfolioUrl-error` : undefined}
              {...form.register("portfolioUrl")}
            />
            {form.formState.errors.portfolioUrl && (
            <p id={`${uid}-portfolioUrl-error`} className="text-sm text-destructive">{form.formState.errors.portfolioUrl.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label id={`${uid}-availability-label`}>When can you start?</Label>
            <Controller
              control={form.control}
              name="availability"
              render={({ field }) => (
                <RadioGroup
                  aria-labelledby={`${uid}-availability-label`}
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="immediate" id={`${uid}-availability-immediate`} />
                    <Label htmlFor={`${uid}-availability-immediate`}>Immediately</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="two-weeks" id={`${uid}-availability-two-weeks`} />
                    <Label htmlFor={`${uid}-availability-two-weeks`}>Two Weeks</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="one-month" id={`${uid}-availability-one-month`} />
                    <Label htmlFor={`${uid}-availability-one-month`}>One Month</Label>
                  </div>
                </RadioGroup>
              )}
            />
            {form.formState.errors.availability && (
            <p id={`${uid}-availability-error`} className="text-sm text-destructive">{form.formState.errors.availability.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-comments`}>Additional Comments</Label>
            <Textarea
              id={`${uid}-comments`}
              placeholder=""
              aria-invalid={Boolean(form.formState.errors.comments)}
              aria-describedby={form.formState.errors.comments ? `${uid}-comments-error` : undefined}
              {...form.register("comments")}
            />
            {form.formState.errors.comments && (
            <p id={`${uid}-comments-error`} className="text-sm text-destructive">{form.formState.errors.comments.message}</p>
          )}
          </div>
          </div>
        )}

          <div className="flex justify-between pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={prevStep} 
              disabled={currentStep === 0}
              className={cn(currentStep === 0 && "invisible")}
            >
              Back
            </Button>
            
            {currentStep < steps.length - 1 ? (
              <Button type="button" onClick={nextStep}>
                Next
              </Button>
            ) : (
              <Button type="submit">Submit</Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

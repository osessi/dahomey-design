"use client";

/**
 * Création de compte en trois étapes, from FormsCN (https://www.formscn.space).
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
import { Checkbox } from "@/components/dahomey/checkbox";

const formSchema = z.object({
  email: z.string().email("Invalid email address").min(1, "Email Address is required"),
  password: z.string().min(1, "Password is required"),
  fullName: z.string().min(1, "Full Name is required"),
  bio: z.string().optional().or(z.literal("")),
  website: z.string().optional().or(z.literal("")),
  theme: z.enum(["light", "dark", "system"]),
  notifications: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

export function OnboardingWizardForm({ onSubmit: send }: { onSubmit?: (data: FormValues) => void | Promise<void> }) {
  const uid = useId();
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [
  {
    "id": "account",
    "title": "Account",
    "description": "Create your secure account",
    "fields": [
      "email",
      "password"
    ]
  },
  {
    "id": "profile",
    "title": "Profile",
    "description": "Tell us about yourself",
    "fields": [
      "fullName",
      "bio",
      "website"
    ]
  },
  {
    "id": "preferences",
    "title": "Preferences",
    "description": "Customize your experience",
    "fields": [
      "theme",
      "notifications"
    ]
  }
];

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
      bio: "",
      website: "",
      theme: "system",
      notifications: false,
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
        <CardTitle>Create your account</CardTitle>
        <CardDescription>Three short steps and you are in.</CardDescription>
        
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
            <Label htmlFor={`${uid}-email`}>Email Address</Label>
            <Input
              id={`${uid}-email`}
              type="email"
              placeholder="koffi@example.com"
              aria-invalid={Boolean(form.formState.errors.email)}
              aria-describedby={form.formState.errors.email ? `${uid}-email-error` : undefined}
              {...form.register("email")}
            />
            {form.formState.errors.email && (
            <p id={`${uid}-email-error`} className="text-sm text-destructive">{form.formState.errors.email.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-password`}>Password</Label>
            <Input
              id={`${uid}-password`}
              type="password"
              placeholder="••••••••"
              aria-invalid={Boolean(form.formState.errors.password)}
              aria-describedby={form.formState.errors.password ? `${uid}-password-error` : undefined}
              {...form.register("password")}
            />
            {form.formState.errors.password && (
            <p id={`${uid}-password-error`} className="text-sm text-destructive">{form.formState.errors.password.message}</p>
          )}
          </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-4 transition duration-200 starting:translate-x-2 starting:opacity-0 motion-reduce:transition-none">
                      <div className="space-y-2">
            <Label htmlFor={`${uid}-fullName`}>Full Name</Label>
            <Input
              id={`${uid}-fullName`}
              type="text"
              placeholder="Koffi Mensah"
              aria-invalid={Boolean(form.formState.errors.fullName)}
              aria-describedby={form.formState.errors.fullName ? `${uid}-fullName-error` : undefined}
              {...form.register("fullName")}
            />
            {form.formState.errors.fullName && (
            <p id={`${uid}-fullName-error`} className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-bio`}>Bio</Label>
            <Textarea
              id={`${uid}-bio`}
              placeholder="What you do, in a sentence or two"
              aria-invalid={Boolean(form.formState.errors.bio)}
              aria-describedby={form.formState.errors.bio ? `${uid}-bio-error` : undefined}
              {...form.register("bio")}
            />
            {form.formState.errors.bio && (
            <p id={`${uid}-bio-error`} className="text-sm text-destructive">{form.formState.errors.bio.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-website`}>Website</Label>
            <Input
              id={`${uid}-website`}
              type="url"
              placeholder="https://example.com"
              aria-invalid={Boolean(form.formState.errors.website)}
              aria-describedby={form.formState.errors.website ? `${uid}-website-error` : undefined}
              {...form.register("website")}
            />
            {form.formState.errors.website && (
            <p id={`${uid}-website-error`} className="text-sm text-destructive">{form.formState.errors.website.message}</p>
          )}
          </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4 transition duration-200 starting:translate-x-2 starting:opacity-0 motion-reduce:transition-none">
                      <div className="space-y-2">
            <Label htmlFor={`${uid}-theme`}>Theme Preference</Label>
            <Controller
              control={form.control}
              name="theme"
              render={({ field }) => (
                <Select items={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }]} onValueChange={field.onChange} value={field.value || null}>
                  <SelectTrigger className="w-full" id={`${uid}-theme`}>
                    <SelectValue placeholder="Select an option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {form.formState.errors.theme && (
            <p id={`${uid}-theme-error`} className="text-sm text-destructive">{form.formState.errors.theme.message}</p>
          )}
          </div>

          <div className="flex items-center space-x-2">
            <Controller
              control={form.control}
              name="notifications"
              render={({ field }) => (
                <Checkbox
                  id={`${uid}-notifications`}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor={`${uid}-notifications`} className="font-normal">
              Enable Email Notifications
            </Label>
            {form.formState.errors.notifications && (
            <p id={`${uid}-notifications-error`} className="text-sm text-destructive">{form.formState.errors.notifications.message}</p>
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

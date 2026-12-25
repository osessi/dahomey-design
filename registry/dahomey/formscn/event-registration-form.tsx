"use client";

/**
 * Inscription à un évènement, from FormsCN (https://www.formscn.space).
 * By the author of https://github.com/AbdullahMukadam/formscn, who declares it MIT in README.md (commit 14782c5b, read 2026-12-24); the repository holds no licence file and names no copyright holder.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/dahomey/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/dahomey/card";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { Textarea } from "@/components/dahomey/textarea";
import { toast } from "@/components/dahomey/toast";

const formSchema = z.object({
  attendeeName: z.string().min(2, "Name is required"),
  attendeeEmail: z.string().email("Invalid email"),
  company: z.string().optional(),
  dietaryRestrictions: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function EventRegistrationForm({ onSubmit: send }: { onSubmit?: (data: FormValues) => void | Promise<void> }) {
  const uid = useId();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      attendeeName: "",
      attendeeEmail: "",
      company: "",
      dietaryRestrictions: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    await send?.(data);
    toast.success("Successfully registered for the event!");
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Event Registration</CardTitle>
        <CardDescription>Places are limited: register each person separately.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`${uid}-attendeeName`}>Full Name</Label>
            <Input
              id={`${uid}-attendeeName`}
              placeholder="Koffi Mensah"
              aria-invalid={Boolean(form.formState.errors.attendeeName)}
              aria-describedby={form.formState.errors.attendeeName ? `${uid}-attendeeName-error` : undefined}
              {...form.register("attendeeName")}
            />
            {form.formState.errors.attendeeName && (
              <p id={`${uid}-attendeeName-error`} className="text-sm text-destructive">{form.formState.errors.attendeeName.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor={`${uid}-attendeeEmail`}>Work Email</Label>
            <Input
              id={`${uid}-attendeeEmail`}
              type="email"
              placeholder="koffi@example.com"
              aria-invalid={Boolean(form.formState.errors.attendeeEmail)}
              aria-describedby={form.formState.errors.attendeeEmail ? `${uid}-attendeeEmail-error` : undefined}
              {...form.register("attendeeEmail")}
            />
            {form.formState.errors.attendeeEmail && (
              <p id={`${uid}-attendeeEmail-error`} className="text-sm text-destructive">{form.formState.errors.attendeeEmail.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor={`${uid}-company`}>Company Name</Label>
            <Input
              id={`${uid}-company`}
              placeholder="Atlantique Fret"
              aria-invalid={Boolean(form.formState.errors.company)}
              aria-describedby={form.formState.errors.company ? `${uid}-company-error` : undefined}
              {...form.register("company")}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor={`${uid}-dietaryRestrictions`}>Dietary Requirements</Label>
            <Textarea
              id={`${uid}-dietaryRestrictions`}
              placeholder="Vegetarian, Gluten-free, etc."
              className="min-h-[80px]"
              aria-invalid={Boolean(form.formState.errors.dietaryRestrictions)}
              aria-describedby={form.formState.errors.dietaryRestrictions ? `${uid}-dietaryRestrictions-error` : undefined}
              {...form.register("dietaryRestrictions")}
            />
            <p className="text-sm text-muted-foreground">
              Let us know if you have any food allergies
            </p>
          </div>

          <Button type="submit" className="w-full">Register Now</Button>
        </form>
      </CardContent>
    </Card>
  );
}

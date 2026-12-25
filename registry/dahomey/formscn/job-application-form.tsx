"use client";

/**
 * Candidature à un poste, from FormsCN (https://www.formscn.space).
 * By the author of https://github.com/AbdullahMukadam/formscn, who declares it MIT in README.md (commit 14782c5b, read 2026-12-24); the repository holds no licence file and names no copyright holder.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/dahomey/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/dahomey/card";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { Textarea } from "@/components/dahomey/textarea";
import { Checkbox } from "@/components/dahomey/checkbox";
import { toast } from "@/components/dahomey/toast";

const formSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  portfolio: z.string().url("Invalid URL").optional().or(z.literal("")),
  coverLetter: z.string().min(50, "Cover letter must be at least 50 characters"),
  remote: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

export function JobApplicationForm({ onSubmit: send }: { onSubmit?: (data: FormValues) => void | Promise<void> }) {
  const uid = useId();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      portfolio: "",
      coverLetter: "",
      remote: false,
    },
  });

  const onSubmit = async (data: FormValues) => {
    await send?.(data);
    toast.success("Application submitted successfully!");
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Job Application</CardTitle>
        <CardDescription>Tell us about yourself. We answer within a week.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`${uid}-fullName`}>Full Name</Label>
            <Input
              id={`${uid}-fullName`}
              placeholder="Aïcha Bello"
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
              placeholder="aicha@example.com"
              aria-invalid={Boolean(form.formState.errors.email)}
              aria-describedby={form.formState.errors.email ? `${uid}-email-error` : undefined}
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p id={`${uid}-email-error`} className="text-sm text-destructive">{form.formState.errors.email.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor={`${uid}-portfolio`}>Portfolio URL</Label>
            <Input
              id={`${uid}-portfolio`}
              type="url"
              placeholder="https://aichabello.example"
              aria-invalid={Boolean(form.formState.errors.portfolio)}
              aria-describedby={form.formState.errors.portfolio ? `${uid}-portfolio-error` : undefined}
              {...form.register("portfolio")}
            />
            <p className="text-sm text-muted-foreground">Link to your work or personal website</p>
            {form.formState.errors.portfolio && (
              <p id={`${uid}-portfolio-error`} className="text-sm text-destructive">{form.formState.errors.portfolio.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor={`${uid}-coverLetter`}>Cover Letter</Label>
            <Textarea
              id={`${uid}-coverLetter`}
              placeholder="Tell us why you're a great fit..."
              className="min-h-[120px]"
              aria-invalid={Boolean(form.formState.errors.coverLetter)}
              aria-describedby={form.formState.errors.coverLetter ? `${uid}-coverLetter-error` : undefined}
              {...form.register("coverLetter")}
            />
            {form.formState.errors.coverLetter && (
              <p className="text-sm text-destructive">
                {form.formState.errors.coverLetter.message}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Controller
              control={form.control}
              name="remote"
              render={({ field }) => (
                <Checkbox
                  id={`${uid}-remote`}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor={`${uid}-remote`} className="font-normal">
              I am applying for a remote position
            </Label>
          </div>

          <Button type="submit" className="w-full">Submit Application</Button>
        </form>
      </CardContent>
    </Card>
  );
}

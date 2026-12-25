"use client";

/**
 * Demande d'assistance, from FormsCN (https://www.formscn.space).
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
import { toast } from "@/components/dahomey/toast";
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
  email: z.string().email("Invalid email address").min(1, "Contact Email is required"),
  category: z.enum(["bug", "feature", "billing", "other"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  subject: z.string().min(1, "Subject is required"),
  description: z.string().min(1, "Description is required"),
});

type FormValues = z.infer<typeof formSchema>;
export function SupportTicketForm({ onSubmit: send }: { onSubmit?: (data: FormValues) => void | Promise<void> }) {
  const uid = useId();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      category: "bug",
      priority: "low",
      subject: "",
      description: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    await send?.(data);
    toast.success("Form submitted successfully!");
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Support Ticket</CardTitle>
        <CardDescription>Describe the problem and we will get back to you.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`${uid}-email`}>Contact Email</Label>
            <Input
              id={`${uid}-email`}
              type="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(form.formState.errors.email)}
              aria-describedby={form.formState.errors.email ? `${uid}-email-error` : undefined}
              {...form.register("email")}
            />
            {form.formState.errors.email && (
            <p id={`${uid}-email-error`} className="text-sm text-destructive">{form.formState.errors.email.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-category`}>Issue Category</Label>
            <Controller
              control={form.control}
              name="category"
              render={({ field }) => (
                <Select items={[{ value: "bug", label: "Bug Report" }, { value: "feature", label: "Feature Request" }, { value: "billing", label: "Billing" }, { value: "other", label: "Other" }]} onValueChange={field.onChange} value={field.value || null}>
                  <SelectTrigger className="w-full" id={`${uid}-category`}>
                    <SelectValue placeholder="Select an option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bug">Bug Report</SelectItem>
                    <SelectItem value="feature">Feature Request</SelectItem>
                    <SelectItem value="billing">Billing</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {form.formState.errors.category && (
            <p id={`${uid}-category-error`} className="text-sm text-destructive">{form.formState.errors.category.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label id={`${uid}-priority-label`}>Priority Level</Label>
            <Controller
              control={form.control}
              name="priority"
              render={({ field }) => (
                <RadioGroup
                  aria-labelledby={`${uid}-priority-label`}
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="low" id={`${uid}-priority-low`} />
                    <Label htmlFor={`${uid}-priority-low`}>Low</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="medium" id={`${uid}-priority-medium`} />
                    <Label htmlFor={`${uid}-priority-medium`}>Medium</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="high" id={`${uid}-priority-high`} />
                    <Label htmlFor={`${uid}-priority-high`}>High</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="urgent" id={`${uid}-priority-urgent`} />
                    <Label htmlFor={`${uid}-priority-urgent`}>Urgent</Label>
                  </div>
                </RadioGroup>
              )}
            />
            {form.formState.errors.priority && (
            <p id={`${uid}-priority-error`} className="text-sm text-destructive">{form.formState.errors.priority.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-subject`}>Subject</Label>
            <Input
              id={`${uid}-subject`}
              type="text"
              placeholder="Brief summary of the issue"
              aria-invalid={Boolean(form.formState.errors.subject)}
              aria-describedby={form.formState.errors.subject ? `${uid}-subject-error` : undefined}
              {...form.register("subject")}
            />
            {form.formState.errors.subject && (
            <p id={`${uid}-subject-error`} className="text-sm text-destructive">{form.formState.errors.subject.message}</p>
          )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${uid}-description`}>Description</Label>
            <Textarea
              id={`${uid}-description`}
              placeholder="Please describe the issue in detail..."
              aria-invalid={Boolean(form.formState.errors.description)}
              aria-describedby={form.formState.errors.description ? `${uid}-description-error` : undefined}
              {...form.register("description")}
            />
            {form.formState.errors.description && (
            <p id={`${uid}-description-error`} className="text-sm text-destructive">{form.formState.errors.description.message}</p>
          )}
          <p className="text-sm text-muted-foreground">Include steps to reproduce if applicable</p>
          </div>

          <Button type="submit" className="w-full">Submit</Button>
        </form>
      </CardContent>
    </Card>
  );
}
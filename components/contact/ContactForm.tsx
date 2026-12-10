"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send, CheckCircle2 } from "lucide-react";
import { Button, GlassCard, Input, Textarea, useToast } from "@/components/ui";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().optional(),
  subject: z.string().trim().min(3, "Please enter a short subject"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not send enquiry", "error");
        return;
      }
      toast("Enquiry sent! Our Jaipur team will reply shortly.", "success");
      setSubmitted(true);
      reset();
    } catch {
      toast("Network error while sending enquiry", "error");
    }
  };

  return (
    <GlassCard coveGlow>
      {submitted ? (
        <div className="py-10 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#2f6f4e]" />
          <h3 className="mt-3 font-serif text-2xl font-semibold text-walnut">
            Thank you for reaching out!
          </h3>
          <p className="mt-2 text-sm text-ink-muted">
            We&apos;ve logged your message with the Aarambh Group hospitality desk.
          </p>
          <Button variant="ghost" className="mt-5" onClick={() => setSubmitted(false)}>
            Send another message
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-walnut">Send an Enquiry</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Your Name" placeholder="Aarav Mehta" error={errors.name?.message} {...register("name")} />
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone (Optional)"
              placeholder="073000 73679"
              error={errors.phone?.message}
              {...register("phone")}
            />
            <Input
              label="Subject"
              placeholder="Private terrace dates / long stay"
              error={errors.subject?.message}
              {...register("subject")}
            />
          </div>
          <Textarea
            label="Message"
            placeholder="Tell us your preferred dates, guest count, or questions…"
            error={errors.message?.message}
            {...register("message")}
          />
          <Button
            type="submit"
            variant="terracotta"
            size="lg"
            loading={isSubmitting}
            leftIcon={<Send className="h-4 w-4" />}
          >
            Submit Enquiry
          </Button>
        </form>
      )}
    </GlassCard>
  );
}

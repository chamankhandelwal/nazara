"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserPlus } from "lucide-react";
import { Button, Container, GlassCard, Input, NazaraLogo, useToast } from "@/components/ui";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Unable to register", "error");
        return;
      }

      // Sign in immediately as the new guest user
      await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      toast("Account created! Welcome to Nazara Stays.", "success");
      router.push("/stays");
      router.refresh();
    } catch {
      toast("Network error while registering", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center py-12">
      <Container>
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="text-center">
            <Link href="/" className="inline-block">
              <NazaraLogo size="md" />
            </Link>
            <h1 className="mt-4 font-serif text-3xl font-semibold text-walnut">
              Create Guest Account
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Request Jaipur stays and track your confirmations in one place.
            </p>
          </div>

          <GlassCard coveGlow>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="Aarav Mehta"
                error={errors.name?.message}
                {...register("name")}
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register("email")}
              />
              <Input
                label="Phone Number (Optional)"
                placeholder="098290 11223"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Minimum 8 characters"
                error={errors.password?.message}
                {...register("password")}
              />
              <Button
                type="submit"
                variant="terracotta"
                size="lg"
                className="w-full"
                loading={loading}
                leftIcon={<UserPlus className="h-4 w-4" />}
              >
                Create Account
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-ink-muted">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-terracotta hover:underline">
                Sign in
              </Link>
            </p>
          </GlassCard>
        </div>
      </Container>
    </main>
  );
}

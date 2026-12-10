"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound, LogIn, Sparkles } from "lucide-react";
import { Badge, Button, GlassCard, Input, NazaraLogo, useToast } from "@/components/ui";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  { role: "user", label: "Guest (user)", email: "user@nazara.test", pass: "Nazara@123" },
  { role: "admin", label: "Host (admin)", email: "admin@nazara.test", pass: "Nazara@123" },
  { role: "superadmin", label: "Superadmin", email: "superadmin@nazara.test", pass: "Nazara@123" },
];

export function LoginForm() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const urlError = searchParams.get("error");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const fillDemo = (email: string, pass: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", pass, { shouldValidate: true });
    toast(`Filled demo credentials for ${email}`, "info");
  };

  const onSubmit = async (values: LoginValues) => {
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (!res || res.error) {
        const message =
          res?.error === "CredentialsSignin"
            ? "Invalid email, password, or suspended account."
            : "Sign-in could not connect to the server/database. Check /api/health.";
        toast(message, "error");
        return;
      }

      toast("Welcome back to Nazara Stays!", "success");
      window.location.assign(callbackUrl);
    } catch {
      toast("Unable to sign in right now.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="text-center">
        <Link href="/" className="inline-block">
          <NazaraLogo size="md" />
        </Link>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-walnut">
          Welcome Back
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Sign in to manage bookings, stays, or your Jaipur sanctuary.
        </p>
      </div>

      {urlError === "suspended" && (
        <div className="rounded-xl border border-[#a63a2b]/40 bg-[#a63a2b]/10 p-3 text-center text-xs text-[#882b1e]">
          Your account has been suspended. Please contact Aarambh Group support.
        </div>
      )}

      <GlassCard coveGlow>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@nazara.test"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register("password")}
          />
          <Button
            type="submit"
            variant="gold"
            size="lg"
            className="w-full"
            loading={loading}
            leftIcon={<LogIn className="h-4 w-4" />}
          >
            Sign In
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-muted">
          New to Nazara Stays?{" "}
          <Link href="/register" className="font-semibold text-terracotta hover:underline">
            Create a guest account
          </Link>
        </p>
      </GlassCard>

      {/* Clearly marked Demo Credentials Box */}
      <GlassCard className="border-dashed border-terracotta/50 bg-sand/45">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta">
            <KeyRound className="h-3.5 w-3.5" /> Demo Credentials (Seeded)
          </span>
          <Badge variant="warning">Dev / Demo Only</Badge>
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          Click &ldquo;Fill&rdquo; to test any role after running <code className="font-mono">npm run seed</code>.
          Remove this box before public launch.
        </p>
        <div className="mt-3 space-y-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <div
              key={acc.role}
              className="flex items-center justify-between gap-2 rounded-xl border border-sand bg-ivory/90 px-3 py-2 text-xs"
            >
              <div>
                <p className="font-semibold text-walnut">{acc.label}</p>
                <p className="font-mono text-[11px] text-ink-muted">
                  {acc.email} · {acc.pass}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<Sparkles className="h-3 w-3 text-gold" />}
                onClick={() => fillDemo(acc.email, acc.pass)}
              >
                Fill
              </Button>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

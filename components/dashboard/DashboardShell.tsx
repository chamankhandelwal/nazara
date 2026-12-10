"use client";

import React from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { Badge, Button, Container, NazaraLogo, WoodPanel } from "@/components/ui";
import type { UserRole } from "@/models/User";

interface DashboardShellProps {
  user: {
    name: string;
    email: string;
    role: UserRole;
  };
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function DashboardShell({ user, title, subtitle, children }: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-cream">
      <WoodPanel coveGlow className="border-b border-gold/40 py-6">
        <Container className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="rounded-2xl bg-cream/95 px-3 py-1.5 shadow-sm">
              <NazaraLogo size="sm" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="gold">
                  <ShieldCheck className="mr-1 h-3 w-3" />
                  {user.role.toUpperCase()}
                </Badge>
                <span className="text-xs text-sand/85">{user.email}</span>
              </div>
              <h1 className="mt-1 font-serif text-2xl font-semibold text-cream sm:text-3xl">
                {title}
              </h1>
              <p className="text-xs text-sand/85 sm:text-sm">{subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/">
              <Button variant="ghost" size="sm" className="bg-ivory/95!" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Public Site
              </Button>
            </Link>
            {user.role === "superadmin" && (
              <Link href="/dashboard/admin">
                <Button variant="ghost" size="sm" className="bg-ivory/95!">
                  Host View
                </Button>
              </Link>
            )}
            <Button
              variant="terracotta"
              size="sm"
              leftIcon={<LogOut className="h-3.5 w-3.5" />}
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Sign out
            </Button>
          </div>
        </Container>
      </WoodPanel>

      <Container className="py-8 sm:py-10">{children}</Container>
    </div>
  );
}

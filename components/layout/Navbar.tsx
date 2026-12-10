"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Menu, X, LayoutDashboard, LogOut, UserCheck } from "lucide-react";
import { Button, Container, NazaraLogo, SwingingNazar } from "@/components/ui";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/stays", label: "Stays" },
  { href: "/gallery", label: "Gallery" },
  { href: "/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dashboardHref = session?.user?.role
    ? `/dashboard/${session.user.role}`
    : "/login";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled
          ? "glass-surface cove-light-edge border-x-0 border-t-0"
          : "border-b border-sand/80 bg-cream/90 backdrop-blur-xs"
      )}
    >
      <Container className="flex h-18 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="focus-visible:rounded-xl" aria-label="Nazara Stays Home">
            <span className="hidden sm:inline-flex">
              <NazaraLogo size="sm" />
            </span>
            <span className="inline-flex items-center gap-2 sm:hidden">
              <NazaraLogo variant="icon" size="sm" />
              <span className="font-serif text-lg font-semibold tracking-[0.22em] text-walnut">
                NAZARA
              </span>
            </span>
          </Link>
          <SwingingNazar size={18} className="hidden md:inline-flex opacity-85" />
        </div>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-terracotta",
                  active ? "text-terracotta font-semibold" : "text-walnut"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {session?.user ? (
            <>
              <Link href={dashboardHref}>
                <Button variant="ghost" size="sm" leftIcon={<LayoutDashboard className="h-3.5 w-3.5" />}>
                  {session.user.role === "user" ? "My Bookings" : `${session.user.role} Panel`}
                </Button>
              </Link>
              <Button
                variant="walnut"
                size="sm"
                leftIcon={<LogOut className="h-3.5 w-3.5" />}
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" leftIcon={<UserCheck className="h-3.5 w-3.5" />}>
                  Sign in
                </Button>
              </Link>
              <Link href="/stays">
                <Button variant="gold" size="sm">
                  Book a Stay
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-xl border border-taupe/50 bg-ivory p-2 text-walnut md:hidden cursor-pointer"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-sand bg-ivory px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-medium",
                  pathname === item.href ? "bg-sand/70 text-terracotta" : "text-walnut hover:bg-sand/40"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-sand pt-3">
              {session?.user ? (
                <>
                  <Link href={dashboardHref} onClick={() => setMobileOpen(false)}>
                    <Button variant="gold" size="sm" className="w-full">
                      {session.user.role === "user" ? "My Bookings" : `${session.user.role} Dashboard`}
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setMobileOpen(false);
                      signOut({ callbackUrl: "/" });
                    }}
                  >
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="ghost" size="sm" className="w-full">
                      Sign in
                    </Button>
                  </Link>
                  <Link href="/stays" onClick={() => setMobileOpen(false)}>
                    <Button variant="gold" size="sm" className="w-full">
                      Explore Jaipur Stays
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;

  const isDashboard = pathname.startsWith("/dashboard");
  const isProtectedApi =
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/superadmin") ||
    pathname.startsWith("/api/upload");

  if (!isDashboard && !isProtectedApi) {
    return NextResponse.next();
  }

  if (!user) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user.status === "suspended") {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Account suspended" }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/login?error=suspended", req.url));
  }

  if (pathname.startsWith("/dashboard/superadmin") || pathname.startsWith("/api/superadmin")) {
    if (user.role !== "superadmin") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden: superadmin access required" }, { status: 403 });
      }
      return NextResponse.redirect(new URL(`/dashboard/${user.role}`, req.url));
    }
  }

  if (pathname.startsWith("/dashboard/admin") || pathname.startsWith("/api/admin")) {
    if (user.role !== "admin" && user.role !== "superadmin") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden: admin access required" }, { status: 403 });
      }
      return NextResponse.redirect(new URL(`/dashboard/${user.role}`, req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/admin/:path*",
    "/api/superadmin/:path*",
    "/api/upload/:path*",
  ],
};

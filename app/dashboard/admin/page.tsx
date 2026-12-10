import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminDashboardClient } from "@/components/dashboard/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard/admin");
  }
  if (session.user.role !== "admin" && session.user.role !== "superadmin") {
    redirect(`/dashboard/${session.user.role}`);
  }

  return (
    <AdminDashboardClient
      actor={{
        id: session.user.id,
        name: session.user.name ?? "Host",
        email: session.user.email ?? "",
        role: session.user.role,
      }}
    />
  );
}

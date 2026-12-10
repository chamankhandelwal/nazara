import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SuperadminDashboardClient } from "@/components/dashboard/SuperadminDashboardClient";

export const dynamic = "force-dynamic";

export default async function SuperadminDashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard/superadmin");
  }
  if (session.user.role !== "superadmin") {
    redirect(`/dashboard/${session.user.role}`);
  }

  return (
    <SuperadminDashboardClient
      actor={{
        id: session.user.id,
        name: session.user.name ?? "Superadmin",
        email: session.user.email ?? "",
        role: session.user.role,
      }}
    />
  );
}

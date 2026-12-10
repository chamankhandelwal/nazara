import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { UserDashboardClient } from "@/components/dashboard/UserDashboardClient";

export const dynamic = "force-dynamic";

export default async function UserDashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard/user");
  }

  return (
    <UserDashboardClient
      actor={{
        id: session.user.id,
        name: session.user.name ?? "Guest",
        email: session.user.email ?? "",
        role: session.user.role,
      }}
    />
  );
}

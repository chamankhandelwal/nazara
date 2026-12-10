import React, { Suspense } from "react";
import { Container, Skeleton } from "@/components/ui";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center py-12">
      <Container>
        <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-md" />}>
          <LoginForm />
        </Suspense>
      </Container>
    </main>
  );
}

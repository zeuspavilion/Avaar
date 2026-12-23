import { Suspense } from "react";
import type { Metadata } from "next";
import AuthShell from "../components/site/AuthShell";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in — Persona AI",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Sign in"
      subtitle="Access your studio, your personas and your render history."
    >
      <Suspense
        fallback={<div className="h-72 animate-pulse rounded-xl bg-ink-900" />}
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}

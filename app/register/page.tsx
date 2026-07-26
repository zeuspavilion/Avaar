import { Suspense } from "react";
import type { Metadata } from "next";
import AuthShell from "../components/site/AuthShell";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = {
  title: "Create account — Persona AI",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create account"
      subtitle="Set up your studio, choose a minute pack, and upload your first recording."
    >
      <Suspense
        fallback={<div className="h-96 animate-pulse rounded-xl bg-ink-900" />}
      >
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import Overview from "./Overview";

export const metadata: Metadata = {
  title: "Overview",
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-2xl bg-ink-900" />}
    >
      <Overview />
    </Suspense>
  );
}

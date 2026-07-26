"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  UserRound,
} from "lucide-react";
import { PLANS, formatINR } from "../lib/plans";
import type { PlanId } from "../lib/plans";
import { useSession } from "../lib/session";

export default function RegisterForm() {
  const { register, activatePlan } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const preselected = searchParams.get("plan") as PlanId | null;
  const [plan, setPlan] = useState<PlanId | null>(
    PLANS.some((p) => p.id === preselected) ? preselected : null,
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    const result = register(name, email, password);
    if (!result.ok) {
      setError(result.error ?? "Could not create your account.");
      setBusy(false);
      return;
    }

    // No payment gateway yet — selecting a pack here grants access immediately.
    if (plan) activatePlan(plan);
    router.push(plan ? `/dashboard?activated=${plan}` : "/dashboard");
  };

  return (
    <>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-2">
          <span className="font-inter text-[11px] uppercase tracking-widest text-ink-400">
            Full name
          </span>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-ink-700 bg-ink-900 py-4 pl-11 pr-4 font-inter text-sm text-white placeholder-ink-600 transition-colors focus:border-accent focus:outline-none"
            />
          </div>
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-inter text-[11px] uppercase tracking-widest text-ink-400">
            Email
          </span>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-ink-700 bg-ink-900 py-4 pl-11 pr-4 font-inter text-sm text-white placeholder-ink-600 transition-colors focus:border-accent focus:outline-none"
            />
          </div>
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-inter text-[11px] uppercase tracking-widest text-ink-400">
            Password
          </span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-ink-700 bg-ink-900 py-4 pl-11 pr-12 font-inter text-sm text-white placeholder-ink-600 transition-colors focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-500 transition-colors hover:text-ink-300"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </label>

        {/* Plan picker */}
        <div className="flex flex-col gap-3">
          <span className="font-inter text-[11px] uppercase tracking-widest text-ink-400">
            Choose a minute pack (optional)
          </span>
          <div className="grid gap-2">
            {PLANS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlan(plan === p.id ? null : p.id)}
                className={[
                  "flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors",
                  plan === p.id
                    ? "border-accent bg-accent/10"
                    : "border-ink-800 bg-ink-900 hover:border-ink-600",
                ].join(" ")}
              >
                <div>
                  <div className="font-inter text-sm font-semibold text-white">
                    {p.name}
                  </div>
                  <div className="font-inter text-xs text-ink-400">
                    {p.minutes} minutes of generated video
                  </div>
                </div>
                <div className="font-inter text-sm font-semibold text-white">
                  {formatINR(p.price)}
                </div>
              </button>
            ))}
          </div>
          <p className="font-inter text-xs text-ink-500">
            Online payments aren&apos;t live yet — picking a pack unlocks the
            studio straight away. You can also skip this and choose later.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <p className="font-inter text-sm text-red-300">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-accent py-4 font-inter text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-bright disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Create account
        </button>
      </form>

      <p className="mt-6 text-center font-inter text-sm text-ink-400">
        Already registered?{" "}
        <Link href="/login" className="text-accent-bright hover:text-white">
          Sign in
        </Link>
      </p>
    </>
  );
}

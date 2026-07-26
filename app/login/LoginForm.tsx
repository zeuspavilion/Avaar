"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2, Mail } from "lucide-react";
import { ADMIN_CREDENTIAL, DEMO_CREDENTIALS, useSession } from "../lib/session";

export default function LoginForm() {
  const { login } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    const result = login(email, password);
    if (!result.ok) {
      setError(result.error ?? "Could not sign you in.");
      setBusy(false);
      return;
    }
    router.push(nextPath);
  };

  const fill = (creds: { email: string; password: string }) => {
    setEmail(creds.email);
    setPassword(creds.password);
    setError("");
  };

  return (
    <>
      <form onSubmit={submit} className="flex flex-col gap-5">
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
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
          Sign in
        </button>
      </form>

      <p className="mt-6 text-center font-inter text-sm text-ink-400">
        No account yet?{" "}
        <Link href="/register" className="text-accent-bright hover:text-white">
          Create one
        </Link>
      </p>

      {/* Demo credentials */}
      <div className="mt-10 rounded-2xl border border-ink-800 bg-ink-900/60 p-6">
        <div className="font-inter text-[11px] uppercase tracking-[0.25em] text-ink-500">
          Demo logins
        </div>
        <p className="mt-2 font-inter text-xs text-ink-500">
          Click one to fill the form instantly.
        </p>

        <div className="mt-5 flex flex-col gap-3">
          {[...DEMO_CREDENTIALS, ADMIN_CREDENTIAL].map((creds) => (
            <button
              key={creds.email}
              type="button"
              onClick={() => fill(creds)}
              className="group flex items-center justify-between gap-4 rounded-xl border border-ink-800 bg-ink-950 px-4 py-3 text-left transition-colors hover:border-accent/50"
            >
              <div className="min-w-0">
                <div className="font-inter text-[10px] uppercase tracking-widest text-accent-bright">
                  {creds.label}
                </div>
                <div className="truncate font-inter text-sm text-white">
                  {creds.email}
                </div>
              </div>
              <code className="shrink-0 rounded-md bg-ink-800 px-2 py-1 font-mono text-xs text-ink-300">
                {creds.password}
              </code>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  CreditCard,
  Film,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { planById } from "../lib/plans";
import { planMinutes, useSession } from "../lib/session";

const NAV = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Generate video", href: "/dashboard/create", icon: Sparkles },
  { label: "Library", href: "/dashboard/library", icon: Film },
  { label: "Plan & usage", href: "/dashboard/plan", icon: CreditCard },
];

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { ready, user, logout } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Guard — bounce anonymous visitors to sign-in, remembering where they were.
  useEffect(() => {
    if (ready && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [ready, user, router, pathname]);

  if (!ready || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
          <p className="font-inter text-xs uppercase tracking-[0.3em] text-ink-500">
            Loading studio
          </p>
        </div>
      </div>
    );
  }

  const plan = planById(user.plan);
  const included = planMinutes(user);
  const used = user.minutesUsed;
  const pct = included ? Math.min(100, Math.round((used / included) * 100)) : 0;

  const navItems = [
    ...NAV,
    ...(user.role === "admin"
      ? [{ label: "Admin console", href: "/dashboard/admin", icon: Shield }]
      : []),
  ];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-6 py-7">
        <Link href="/" className="flex flex-col leading-none">
          <span className="font-podium text-xl font-bold uppercase tracking-wider text-white">
            Persona AI
          </span>
          <span className="mt-1 font-inter text-[9px] uppercase tracking-[0.28em] text-ink-500">
            by Abhishek & Zia
          </span>
        </Link>
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {navItems.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={[
                "flex items-center gap-3 rounded-xl px-3 py-3 font-inter text-sm transition-colors",
                active
                  ? "bg-accent/15 text-white"
                  : "text-ink-400 hover:bg-ink-850 hover:text-white",
              ].join(" ")}
            >
              <item.icon
                className={`h-4 w-4 ${active ? "text-accent-bright" : ""}`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Usage meter */}
      {user.role !== "admin" && (
        <div className="mx-3 mt-8 rounded-2xl border border-ink-800 bg-ink-900 p-5">
          <div className="flex items-center justify-between">
            <span className="font-inter text-[10px] uppercase tracking-[0.25em] text-ink-500">
              {plan ? plan.name : "No plan"}
            </span>
            {plan && (
              <span className="font-inter text-[10px] uppercase tracking-widest text-accent-bright">
                {pct}%
              </span>
            )}
          </div>

          {plan ? (
            <>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ink-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-accent-bright transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-3 font-inter text-xs text-ink-400">
                <span className="text-white">
                  {Math.max(0, Math.round((included - used) * 10) / 10)}
                </span>{" "}
                of {included} minutes left
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 font-inter text-xs leading-relaxed text-ink-400">
                Pick a minute pack to unlock rendering.
              </p>
              <Link
                href="/dashboard/plan"
                className="mt-4 flex items-center justify-center rounded-lg bg-accent px-3 py-2 font-inter text-[10px] font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-bright"
              >
                Choose a plan
              </Link>
            </>
          )}
        </div>
      )}

      <div className="mt-auto border-t border-ink-800 p-3">
        <div className="flex items-center gap-3 rounded-xl px-3 py-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dim font-inter text-xs font-semibold text-white">
            {user.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate font-inter text-sm text-white">
              {user.name}
            </div>
            <div className="truncate font-inter text-xs text-ink-500">
              {user.email}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 font-inter text-sm text-ink-400 transition-colors hover:bg-ink-850 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ink-950">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-ink-800 bg-ink-900/50 lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      <div
        className={[
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "visible" : "invisible",
        ].join(" ")}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={[
            "absolute inset-0 bg-black/70 transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0",
          ].join(" ")}
        />
        <aside
          className={[
            "absolute left-0 top-0 h-full w-72 border-r border-ink-800 bg-ink-900 transition-transform duration-300",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="absolute right-4 top-6 text-ink-400"
          >
            <X className="h-5 w-5" />
          </button>
          {sidebar}
        </aside>
      </div>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-ink-800 bg-ink-950/85 px-5 py-4 backdrop-blur-xl lg:px-10">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="text-ink-300 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/"
            className="hidden items-center gap-2 font-inter text-xs uppercase tracking-widest text-ink-500 transition-colors hover:text-white sm:flex"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back to site
          </Link>

          <div className="ml-auto flex items-center gap-3">
            {plan && (
              <span className="hidden rounded-full border border-ink-700 px-3 py-1 font-inter text-[10px] uppercase tracking-widest text-ink-300 sm:block">
                {plan.name} plan
              </span>
            )}
            {user.role === "admin" && (
              <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-inter text-[10px] uppercase tracking-widest text-accent-bright">
                Admin
              </span>
            )}
            <Link
              href="/dashboard/create"
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-inter text-[11px] font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-bright"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New video</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-5 py-8 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}

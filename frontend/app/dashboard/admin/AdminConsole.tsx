"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Activity,
  IndianRupee,
  ShieldAlert,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import { PLANS, formatINR, planById } from "../../lib/plans";
import { useHydrated, useSession } from "../../lib/session";
import StatusPill from "../StatusPill";
import UsageChart from "../UsageChart";

export default function AdminConsole() {
  const { user, accounts, renders } = useSession();
  const hydrated = useHydrated();

  const stats = useMemo(() => {
    const customers = accounts.filter((a) => a.role !== "admin");
    const paying = customers.filter((a) => a.plan);
    const revenue = paying.reduce(
      (sum, a) => sum + (planById(a.plan)?.price ?? 0),
      0,
    );
    const minutesUsed = customers.reduce((sum, a) => sum + a.minutesUsed, 0);
    const minutesSold = paying.reduce(
      (sum, a) => sum + (planById(a.plan)?.minutes ?? 0),
      0,
    );
    const failed = renders.filter((r) => r.status === "error").length;

    return {
      customers,
      paying,
      revenue,
      minutesUsed: Math.round(minutesUsed * 10) / 10,
      minutesSold,
      failureRate: renders.length
        ? Math.round((failed / renders.length) * 1000) / 10
        : 0,
    };
  }, [accounts, renders]);

  if (!user) return null;

  // Route-level guard — the sidebar link is admin-only, but the URL isn't.
  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-ink-700 bg-ink-900">
          <ShieldAlert className="h-6 w-6 text-ink-400" />
        </div>
        <h1 className="mt-8 font-podium text-3xl uppercase tracking-tight text-white">
          Admins only
        </h1>
        <p className="mt-4 font-inter text-sm text-ink-400">
          This console is restricted to the Persona AI operator account.
        </p>
        <Link
          href="/dashboard"
          className="mt-8 inline-flex rounded-xl border border-ink-600 px-6 py-3 font-inter text-[11px] font-semibold uppercase tracking-widest text-white hover:bg-white/5"
        >
          Back to studio
        </Link>
      </div>
    );
  }

  const tiles = [
    {
      icon: Users,
      label: "Registered users",
      value: stats.customers.length.toString(),
      sub: `${stats.paying.length} with an active pack`,
    },
    {
      icon: IndianRupee,
      label: "Revenue booked",
      value: formatINR(stats.revenue),
      sub: "one-time packs, all-time",
    },
    {
      icon: Activity,
      label: "Minutes rendered",
      value: stats.minutesUsed.toString(),
      sub: `of ${stats.minutesSold} sold`,
    },
    {
      icon: Video,
      label: "Render jobs",
      value: renders.length.toString(),
      sub: `${stats.failureRate}% failure rate`,
    },
  ];

  const planSplit = PLANS.map((p) => ({
    ...p,
    count: stats.customers.filter((a) => a.plan === p.id).length,
  }));
  const noPlan = stats.customers.filter((a) => !a.plan).length;
  const totalUsers = stats.customers.length || 1;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-inter text-[10px] uppercase tracking-[0.3em] text-accent-bright">
            <ShieldAlert className="h-3.5 w-3.5" />
            Operator console
          </div>
          <h1 className="mt-3 font-podium text-3xl uppercase tracking-tight text-white lg:text-4xl">
            Usage and accounts
          </h1>
          <p className="mt-2 font-inter text-sm text-ink-400">
            Platform-wide view of users, minutes and render jobs.
          </p>
        </div>
      </div>

      {/* KPI tiles */}
      <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-ink-800 bg-ink-800 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="bg-ink-900 p-6">
            <div className="flex items-center justify-between">
              <span className="font-inter text-[10px] uppercase tracking-[0.25em] text-ink-500">
                {tile.label}
              </span>
              <tile.icon className="h-4 w-4 text-ink-600" />
            </div>
            <div className="mt-4 font-inter text-3xl font-bold tracking-tight text-white">
              {tile.value}
            </div>
            <div className="mt-1 font-inter text-xs text-ink-500">{tile.sub}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Platform render volume */}
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6 lg:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-inter text-sm font-semibold text-white">
              Platform render volume
            </h2>
            <span className="flex items-center gap-1.5 font-inter text-[10px] uppercase tracking-widest text-ink-500">
              <TrendingUp className="h-3.5 w-3.5" />
              Last 14 days
            </span>
          </div>
          <div className="mt-6">
            {hydrated ? (
              <UsageChart renders={renders} days={14} />
            ) : (
              <div className="h-40 animate-pulse rounded-xl bg-ink-850" />
            )}
          </div>
        </div>

        {/* Plan distribution */}
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6 lg:p-8">
          <h2 className="font-inter text-sm font-semibold text-white">
            Plan distribution
          </h2>

          <div className="mt-6 flex flex-col gap-5">
            {planSplit.map((p) => (
              <div key={p.id}>
                <div className="flex items-baseline justify-between font-inter text-xs">
                  <span className="text-ink-300">{p.name}</span>
                  <span className="text-ink-500">
                    {p.count} {p.count === 1 ? "user" : "users"}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-800">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(p.count / totalUsers) * 100}%` }}
                  />
                </div>
              </div>
            ))}

            <div>
              <div className="flex items-baseline justify-between font-inter text-xs">
                <span className="text-ink-300">No plan</span>
                <span className="text-ink-500">
                  {noPlan} {noPlan === 1 ? "user" : "users"}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-800">
                <div
                  className="h-full rounded-full bg-ink-600"
                  style={{ width: `${(noPlan / totalUsers) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Accounts table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-800 bg-ink-900/60">
        <div className="border-b border-ink-800 px-6 py-5">
          <h2 className="font-inter text-sm font-semibold text-white">
            Accounts
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-ink-800 text-left">
                {["User", "Plan", "Usage", "Joined", "Last active"].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-3 font-inter text-[10px] font-medium uppercase tracking-widest text-ink-500"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800">
              {accounts.map((account) => {
                const plan = planById(account.plan);
                const included = plan?.minutes ?? 0;
                const pct = included
                  ? Math.min(100, Math.round((account.minutesUsed / included) * 100))
                  : 0;

                return (
                  <tr key={account.id} className="hover:bg-ink-900">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dim font-inter text-[10px] font-semibold text-white">
                          {account.name
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-inter text-sm text-white">
                            {account.name}
                            {account.role === "admin" && (
                              <span className="ml-2 rounded-full border border-accent/40 px-2 py-0.5 font-inter text-[9px] uppercase tracking-widest text-accent-bright">
                                admin
                              </span>
                            )}
                          </div>
                          <div className="truncate font-inter text-xs text-ink-500">
                            {account.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {plan ? (
                        <span className="rounded-full border border-ink-700 px-3 py-1 font-inter text-[10px] uppercase tracking-widest text-ink-300">
                          {plan.name}
                        </span>
                      ) : (
                        <span className="font-inter text-xs text-ink-600">—</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      {included ? (
                        <div className="w-36">
                          <div className="font-inter text-xs text-ink-300">
                            {account.minutesUsed} / {included} min
                          </div>
                          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-ink-800">
                            <div
                              className={`h-full rounded-full ${pct > 85 ? "bg-amber" : "bg-accent"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="font-inter text-xs text-ink-600">—</span>
                      )}
                    </td>

                    <td className="px-6 py-4 font-inter text-xs text-ink-400">
                      {new Date(account.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="px-6 py-4 font-inter text-xs text-ink-400">
                      {new Date(account.lastActive).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Job feed */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-800 bg-ink-900/60">
        <div className="border-b border-ink-800 px-6 py-5">
          <h2 className="font-inter text-sm font-semibold text-white">
            Render jobs — all users
          </h2>
        </div>

        <div className="divide-y divide-ink-800">
          {renders.slice(0, 12).map((render) => (
            <div
              key={render.id}
              className="flex flex-wrap items-center gap-4 px-6 py-4"
            >
              <code className="shrink-0 rounded bg-ink-850 px-2 py-1 font-mono text-[11px] text-ink-400">
                {render.id.slice(0, 10)}
              </code>
              <div className="min-w-0 flex-1">
                <div className="truncate font-inter text-sm text-white">
                  {render.title}
                </div>
                <div className="truncate font-inter text-xs text-ink-500">
                  {render.ownerEmail}
                </div>
              </div>
              <span className="font-inter text-xs text-ink-400">
                {render.minutes} min
              </span>
              <span className="hidden font-inter text-xs text-ink-500 sm:block">
                {new Date(render.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <StatusPill status={render.status} />
            </div>
          ))}
        </div>
      </div>

      <p className="mt-6 font-inter text-xs leading-relaxed text-ink-500">
        This console reads the local demo store. Wire it to a real database and
        the payment ledger before using these numbers for anything financial.
      </p>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Film,
  Gauge,
  Sparkles,
  TriangleAlert,
  Video,
  X,
} from "lucide-react";
import { planById } from "../lib/plans";
import { planMinutes, useHydrated, useSession } from "../lib/session";
import { UPLOAD_RULES } from "../components/site/Guidelines";
import StatusPill from "./StatusPill";
import UsageChart from "./UsageChart";

export default function Overview() {
  const { user, renders } = useSession();
  const searchParams = useSearchParams();
  const activated = searchParams.get("activated");
  const [showBanner, setShowBanner] = useState(Boolean(activated));
  const hydrated = useHydrated();

  const myRenders = useMemo(
    () => renders.filter((r) => r.ownerEmail === user?.email),
    [renders, user],
  );

  if (!user) return null;

  const plan = planById(user.plan);
  const included = planMinutes(user);
  const remaining = Math.max(0, Math.round((included - user.minutesUsed) * 10) / 10);
  const done = myRenders.filter((r) => r.status === "done").length;
  const failed = myRenders.filter((r) => r.status === "error").length;

  const tiles = [
    {
      icon: Gauge,
      label: "Minutes used",
      value: user.minutesUsed.toString(),
      sub: included ? `of ${included} included` : "no plan active",
    },
    {
      icon: Clock,
      label: "Minutes left",
      value: included ? remaining.toString() : "—",
      sub: plan ? `${plan.name} pack` : "activate a pack",
    },
    {
      icon: Video,
      label: "Videos generated",
      value: done.toString(),
      sub: `${myRenders.length} jobs total`,
    },
    {
      icon: Film,
      label: "Failed jobs",
      value: failed.toString(),
      sub: failed ? "not charged to you" : "all clear",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      {/* Plan activation banner */}
      {showBanner && plan && (
        <div className="mb-8 flex items-start gap-4 rounded-2xl border border-mint/30 bg-mint/[0.07] p-5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint" />
          <div className="flex-1">
            <p className="font-inter text-sm font-semibold text-white">
              {plan.name} plan activated — {plan.minutes} minutes added.
            </p>
            <p className="mt-1 font-inter text-sm text-ink-300">
              Payments aren&apos;t live yet, so access has been granted straight
              away. Head to the studio and upload your first recording.
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setShowBanner(false)}
            className="text-ink-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-podium text-3xl uppercase tracking-tight text-white lg:text-4xl">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-2 font-inter text-sm text-ink-400">
            {plan
              ? `${plan.name} pack · ${remaining} of ${included} minutes remaining`
              : "No minute pack active — choose one to start rendering."}
          </p>
        </div>

        <Link
          href="/dashboard/create"
          className="group flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-inter text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-bright"
        >
          <Sparkles className="h-4 w-4" />
          Generate a video
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {/* No-plan prompt */}
      {!plan && (
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-amber/30 bg-amber/[0.06] p-6 sm:flex-row sm:items-center">
          <TriangleAlert className="h-5 w-5 shrink-0 text-amber" />
          <p className="flex-1 font-inter text-sm text-ink-200">
            Rendering is locked until a minute pack is active. Pick one — no
            payment step, access is granted instantly.
          </p>
          <Link
            href="/dashboard/plan"
            className="shrink-0 rounded-xl bg-white px-5 py-3 font-inter text-[11px] font-semibold uppercase tracking-widest text-ink-950 transition-colors hover:bg-ink-200"
          >
            Choose a plan
          </Link>
        </div>
      )}

      {/* Stat tiles */}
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
        {/* Usage chart */}
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6 lg:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-inter text-sm font-semibold text-white">
              Minutes rendered
            </h2>
            <span className="font-inter text-[10px] uppercase tracking-widest text-ink-500">
              Last 14 days
            </span>
          </div>
          <div className="mt-6">
            {hydrated ? (
              <UsageChart renders={myRenders} days={14} />
            ) : (
              <div className="h-40 animate-pulse rounded-xl bg-ink-850" />
            )}
          </div>
        </div>

        {/* Checklist */}
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6 lg:p-8">
          <h2 className="font-inter text-sm font-semibold text-white">
            Before you upload
          </h2>
          <p className="mt-2 font-inter text-xs text-ink-500">
            The four rules that decide how good your persona turns out.
          </p>
          <ul className="mt-6 space-y-4">
            {UPLOAD_RULES.slice(0, 4).map((rule) => (
              <li key={rule.title} className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-bright" />
                <span className="font-inter text-sm text-ink-300">
                  {rule.title}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/#guidelines"
            className="mt-6 inline-flex items-center gap-1 font-inter text-xs font-semibold uppercase tracking-widest text-accent-bright hover:text-white"
          >
            All recording rules
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Recent renders */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-800 bg-ink-900/60">
        <div className="flex items-center justify-between border-b border-ink-800 px-6 py-5">
          <h2 className="font-inter text-sm font-semibold text-white">
            Recent renders
          </h2>
          <Link
            href="/dashboard/library"
            className="font-inter text-xs uppercase tracking-widest text-ink-400 hover:text-white"
          >
            View all
          </Link>
        </div>

        {myRenders.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Film className="mx-auto h-8 w-8 text-ink-700" />
            <p className="mt-4 font-inter text-sm text-ink-400">
              No renders yet. Your first generated video will show up here.
            </p>
            <Link
              href="/dashboard/create"
              className="mt-6 inline-flex rounded-xl border border-ink-600 px-5 py-3 font-inter text-[11px] font-semibold uppercase tracking-widest text-white hover:bg-white/5"
            >
              Generate one now
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-ink-800">
            {myRenders.slice(0, 5).map((render) => (
              <div
                key={render.id}
                className="flex flex-wrap items-center gap-4 px-6 py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-inter text-sm text-white">
                    {render.title}
                  </div>
                  <div className="mt-1 truncate font-inter text-xs text-ink-500">
                    {render.script}
                  </div>
                </div>
                <span className="font-inter text-xs text-ink-400">
                  {render.minutes} min
                </span>
                <span className="font-inter text-xs uppercase tracking-widest text-ink-500">
                  {render.language}
                </span>
                <StatusPill status={render.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

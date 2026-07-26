"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Film, Search } from "lucide-react";
import { useSession } from "../../lib/session";
import StatusPill from "../StatusPill";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

const FILTERS = ["all", "done", "processing", "error"] as const;

export default function LibraryView() {
  const { user, renders } = useSession();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  const mine = useMemo(
    () =>
      renders
        .filter((r) => r.ownerEmail === user?.email)
        .filter((r) => (filter === "all" ? true : r.status === filter))
        .filter((r) =>
          query.trim()
            ? (r.title + r.script).toLowerCase().includes(query.toLowerCase())
            : true,
        ),
    [renders, user, filter, query],
  );

  if (!user) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-podium text-3xl uppercase tracking-tight text-white lg:text-4xl">
            Library
          </h1>
          <p className="mt-2 font-inter text-sm text-ink-400">
            Every video your persona has generated.
          </p>
        </div>
        <Link
          href="/dashboard/create"
          className="rounded-xl bg-accent px-6 py-3.5 font-inter text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-bright"
        >
          New video
        </Link>
      </div>

      {/* Controls */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search renders"
            className="w-full rounded-xl border border-ink-800 bg-ink-900 py-3 pl-11 pr-4 font-inter text-sm text-white placeholder-ink-600 focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={[
                "rounded-lg border px-4 py-2.5 font-inter text-[11px] uppercase tracking-widest transition-colors",
                filter === f
                  ? "border-accent bg-accent/15 text-white"
                  : "border-ink-800 text-ink-400 hover:border-ink-600 hover:text-white",
              ].join(" ")}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-800 bg-ink-900/60">
        {mine.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <Film className="mx-auto h-8 w-8 text-ink-700" />
            <p className="mt-4 font-inter text-sm text-ink-400">
              Nothing here yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-ink-800">
            {mine.map((render) => (
              <div
                key={render.id}
                className="flex flex-wrap items-center gap-4 px-6 py-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-ink-800 bg-ink-850">
                  <Film className="h-4 w-4 text-ink-400" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="truncate font-inter text-sm font-medium text-white">
                    {render.title}
                  </div>
                  <div className="mt-1 truncate font-inter text-xs text-ink-500">
                    {render.script}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-5">
                  <span className="font-inter text-xs text-ink-400">
                    {render.minutes} min
                  </span>
                  <span className="font-inter text-xs uppercase tracking-widest text-ink-500">
                    {render.language}
                  </span>
                  <span className="hidden font-inter text-xs text-ink-500 sm:block">
                    {new Date(render.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <StatusPill status={render.status} />

                  {render.status === "done" && (
                    <a
                      href={`${BACKEND_URL}/download/${render.id}`}
                      download
                      className="flex items-center gap-2 rounded-lg border border-ink-700 px-3 py-2 font-inter text-[11px] uppercase tracking-widest text-ink-300 transition-colors hover:border-ink-500 hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">MP4</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="mt-4 font-inter text-xs text-ink-500">
        Downloads stream from the render backend. Seeded demo jobs won&apos;t have
        a file on disk unless that job actually ran locally.
      </p>
    </div>
  );
}

"use client";

import type { RenderJob } from "../lib/session";

const STYLES: Record<RenderJob["status"], string> = {
  done: "border-mint/40 bg-mint/10 text-mint",
  processing: "border-accent/40 bg-accent/10 text-accent-bright",
  cancelled: "text-ink-400",
  queued: "border-ink-600 bg-ink-800 text-ink-300",
  error: "border-red-500/40 bg-red-500/10 text-red-300",
};

const LABELS: Record<RenderJob["status"], string> = {
  done: "Done",
  processing: "Rendering",
  cancelled: "Cancelled",
  queued: "Queued",
  error: "Failed",
};

export default function StatusPill({ status }: { status: RenderJob["status"] }) {
  return (
    <span
      className={`shrink-0 rounded-full border px-3 py-1 font-inter text-[10px] uppercase tracking-widest ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}

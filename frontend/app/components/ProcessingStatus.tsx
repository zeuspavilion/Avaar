"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

interface StatusData {
  ram_percent?: number;
  stage_seconds?: number;
  vram_mb?: number;
  vram_total_mb?: number;
  status: "cancelled" | "cancelling" | "queued" | "processing" | "done" | "error" | "not_found";
  progress: number;
  message: string;
}

interface Props {
  jobId: string;
  backendUrl: string;
  onCancelled: () => void;
  onDone: () => void;
  onError: (msg: string) => void;
}

const STEPS = [
  { threshold: 6, label: "Extracting audio from your video", tech: "ffmpeg" },
  { threshold: 21, label: "Cloning your voice", tech: "Fish Speech / XTTS-v2" },
  { threshold: 98, label: "Synchronising lips to the new speech", tech: "MuseTalk 1.5" },
  { threshold: 100, label: "Finalising the MP4", tech: "encode" },
];

export default function ProcessingStatus({
  jobId,
  backendUrl,
  onCancelled,
  onDone,
  onError,
}: Props) {
  const [data, setData] = useState<StatusData>({
    status: "queued",
    progress: 0,
    message: "Waiting to start…",
  });

  const [notice, setNotice] = useState("");
  const [stopping, setStopping] = useState(false);
  async function cancel() {
    setStopping(true);
    try {
      const result = await fetch(`${backendUrl}/cancel/${jobId}`, { method: "POST", signal: AbortSignal.timeout(8000) });
      if (!result.ok) throw new Error();
    } catch {
      setStopping(false);
      setNotice("Could not confirm cancellation. Check the API window.");
    }
  }
  useEffect(() => {
    let active = true;

    let pending = false;
    const poll = async () => {
      if (pending) return;
      pending = true;
      try {
        const res = await fetch(`${backendUrl}/status/${jobId}`, {cache:"no-store", signal:AbortSignal.timeout(8000)});
        if (!active) return;
        if (res.status === 404) {
          clearInterval(timer);
          onError("The server lost this render. Check your library before retrying.");
          return;
        }
        if (!res.ok) throw new Error();

        const json = (await res.json()) as StatusData;
        if (!active) return;

        setData(json);
        setNotice("");
        if (json.status === "cancelled") {
          clearInterval(timer);
          onCancelled();
          return;
        }

        if (json.status === "done") {
          clearInterval(timer);
          onDone();
        } else if (json.status === "error") {
          clearInterval(timer);
          onError(json.message);
        }
      } catch {
        if (active) setNotice("Connection interrupted. Retrying automatically…");
      } finally {
        pending = false;
      }
    };

    poll(); // immediate first check
    const timer = setInterval(poll, 2000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [jobId, backendUrl, onDone, onError, onCancelled]);

  return (
    <div className="rounded-2xl border border-ink-800 bg-ink-900 p-8 lg:p-10">
      <div className="flex items-center gap-3">
        <Loader2 className="h-4 w-4 animate-spin text-accent-bright" />
        <h2 className="font-inter text-sm font-semibold uppercase tracking-widest text-white">
          Rendering your avatar
        </h2>
        <span className="ml-auto font-inter text-2xl font-bold tracking-tight text-white">
          {data.progress}%
        </span>
      </div>

      <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-ink-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent to-accent-bright transition-all duration-700"
          style={{ width: `${data.progress}%` }}
        />
      </div>

      <p className="mt-3 font-inter text-sm text-ink-400">{data.message}</p>

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-300" aria-live="polite">
        {data.stage_seconds != null && <span>About {data.stage_seconds}s left in this stage</span>}
        {data.ram_percent != null && <span>RAM {data.ram_percent}%</span>}
        {data.vram_mb != null && <span>GPU memory {data.vram_mb} / {data.vram_total_mb} MB</span>}
      </div>
      {notice && <p role="alert" className="mt-3 text-amber-300">{notice}</p>}
      <button type="button" onClick={cancel} disabled={stopping || data.status === "cancelling"}
        className="mt-5 rounded-xl border border-ink-600 px-4 py-2 text-sm text-white disabled:opacity-60">
        {stopping || data.status === "cancelling" ? "Stopping at the next safe point…" : "Cancel render"}
      </button>
      <div className="mt-8 flex flex-col gap-4">
        {STEPS.map((step, i) => {
          const complete = data.progress >= step.threshold;
          const current =
            !complete && data.progress >= (STEPS[i - 1]?.threshold ?? 0);

          return (
            <div key={step.label} className="flex items-center gap-4">
              <div
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                  complete
                    ? "border-mint/50 bg-mint/15 text-mint"
                    : current
                      ? "border-accent/60 bg-accent/15 text-accent-bright"
                      : "border-ink-700 bg-ink-850 text-ink-600",
                ].join(" ")}
              >
                {complete ? (
                  <Check className="h-3.5 w-3.5" />
                ) : current ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span className="font-inter text-[10px]">{i + 1}</span>
                )}
              </div>

              <span
                className={[
                  "font-inter text-sm",
                  complete
                    ? "text-ink-200"
                    : current
                      ? "text-white"
                      : "text-ink-600",
                ].join(" ")}
              >
                {step.label}
              </span>

              <span className="ml-auto font-inter text-[10px] uppercase tracking-widest text-ink-600">
                {step.tech}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-8 border-t border-ink-800 pt-6 font-inter text-xs leading-relaxed text-ink-500">        Keep this page open to follow progress. Voice synthesis may need to finish before stopping.
        Frame estimates update during lip sync.</p>
    </div>
  );
}


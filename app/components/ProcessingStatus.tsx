"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

interface StatusData {
  status: "queued" | "processing" | "done" | "error" | "not_found";
  progress: number;
  message: string;
}

interface Props {
  jobId: string;
  backendUrl: string;
  onDone: () => void;
  onError: (msg: string) => void;
}

const STEPS = [
  { threshold: 5, label: "Extracting audio from your video", tech: "ffmpeg" },
  { threshold: 20, label: "Cloning your voice", tech: "XTTS-v2" },
  { threshold: 60, label: "Synchronising lips to the new speech", tech: "Wav2Lip" },
  { threshold: 100, label: "Finalising the MP4", tech: "encode" },
];

export default function ProcessingStatus({
  jobId,
  backendUrl,
  onDone,
  onError,
}: Props) {
  const [data, setData] = useState<StatusData>({
    status: "queued",
    progress: 0,
    message: "Waiting to start…",
  });

  useEffect(() => {
    let active = true;

    const poll = async () => {
      try {
        const res = await fetch(`${backendUrl}/status/${jobId}`);
        if (!res.ok) return; // keep polling on transient network errors
        const json = (await res.json()) as StatusData;
        if (!active) return;

        setData(json);

        if (json.status === "done") {
          clearInterval(timer);
          onDone();
        } else if (json.status === "error") {
          clearInterval(timer);
          onError(json.message);
        }
      } catch {
        // network hiccup — keep polling
      }
    };

    poll(); // immediate first check
    const timer = setInterval(poll, 2000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [jobId, backendUrl, onDone, onError]);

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

      <p className="mt-8 border-t border-ink-800 pt-6 font-inter text-xs leading-relaxed text-ink-500">
        You can leave this page open or come back later — the job keeps running on
        the GPU worker. The very first render on a fresh server downloads the
        XTTS-v2 model (~1.8 GB) and takes longer than usual.
      </p>
    </div>
  );
}

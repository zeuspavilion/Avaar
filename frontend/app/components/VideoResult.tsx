"use client";

import { CheckCircle2, Download, RotateCcw } from "lucide-react";

interface Props {
  jobId: string;
  backendUrl: string;
  onReset: () => void;
}

export default function VideoResult({ jobId, backendUrl, onReset }: Props) {
  const downloadUrl = `${backendUrl}/download/${jobId}`;

  return (
    <div className="rounded-2xl border border-mint/30 bg-ink-900 p-6 lg:p-8">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-mint" />
        <h2 className="font-inter text-sm font-semibold uppercase tracking-widest text-mint">
          Render complete
        </h2>
        <span className="ml-auto font-inter text-[10px] uppercase tracking-widest text-ink-500">
          Job {jobId.slice(0, 8)}
        </span>
      </div>

      {/* Streams directly from FastAPI — supports range requests for scrubbing */}
      <video controls className="mt-6 w-full rounded-xl bg-black" src={downloadUrl} />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={downloadUrl}
          download={`persona_${jobId.slice(0, 8)}.mp4`}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent py-4 font-inter text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-bright"
        >
          <Download className="h-4 w-4" />
          Download MP4
        </a>
        <button
          type="button"
          onClick={onReset}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-ink-600 py-4 font-inter text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:border-ink-400 hover:bg-white/5"
        >
          <RotateCcw className="h-4 w-4" />
          Generate another
        </button>
      </div>

      <p className="mt-5 font-inter text-xs text-ink-500">
        MP4 at your recording's resolution, no watermark. Yours to publish commercially.
      </p>
    </div>
  );
}

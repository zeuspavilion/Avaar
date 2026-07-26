"use client";

import { DragEvent, useRef, useState } from "react";
import { CheckCircle2, CloudUpload, Info, TriangleAlert } from "lucide-react";

interface Props {
  file: File | null;
  /** Duration of the selected clip in seconds, once metadata has loaded. */
  duration: number | null;
  onFileChange: (file: File | null) => void;
}

const MIN_SECONDS = 300; // 5 minutes — below this the voice clone degrades
const GOOD_SECONDS = 600; // 10 minutes — the recommended sweet spot

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

export default function VideoUpload({ file, duration, onFileChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState("");

  const accept = (candidate: File | null | undefined) => {
    setRejected("");
    if (!candidate) return;
    if (!candidate.type.startsWith("video/")) {
      setRejected("That file isn't a video. Upload an MP4.");
      return;
    }
    if (candidate.type !== "video/mp4") {
      setRejected("Only .mp4 files are accepted by the render pipeline.");
      return;
    }
    onFileChange(candidate);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    accept(e.dataTransfer.files[0]);
  };

  const tooShort = duration !== null && duration < MIN_SECONDS;
  const optimal = duration !== null && duration >= GOOD_SECONDS;

  return (
    <div className="flex flex-col gap-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={[
          "cursor-pointer select-none rounded-2xl border-2 border-dashed p-10 text-center transition-colors lg:p-14",
          dragging
            ? "border-accent bg-accent/10"
            : file
              ? "border-mint/50 bg-mint/[0.04]"
              : "border-ink-700 bg-ink-900 hover:border-ink-500",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4"
          className="hidden"
          onChange={(e) => accept(e.target.files?.[0])}
        />

        {file ? (
          <div className="flex flex-col items-center gap-2">
            <CheckCircle2 className="h-9 w-9 text-mint" />
            <span className="mt-2 font-inter text-base font-medium text-white">
              {file.name}
            </span>
            <span className="font-inter text-sm text-ink-400">
              {(file.size / 1024 / 1024).toFixed(1)} MB
              {duration !== null && ` · ${formatDuration(duration)}`}
            </span>
            <span className="mt-3 font-inter text-xs uppercase tracking-widest text-ink-500">
              Click to choose a different file
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <CloudUpload className="h-10 w-10 text-ink-600" />
            <p className="font-inter text-base text-ink-200">
              Drop your recording here, or click to browse
            </p>
            <p className="font-inter text-sm text-ink-500">
              MP4 only · 5 minutes minimum · 10–15 minutes recommended
            </p>
          </div>
        )}
      </div>

      {rejected && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <p className="font-inter text-sm text-red-300">{rejected}</p>
        </div>
      )}

      {tooShort && (
        <div className="flex items-start gap-3 rounded-xl border border-amber/30 bg-amber/[0.07] p-4">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
          <p className="font-inter text-sm text-ink-200">
            <span className="font-semibold text-amber">
              This clip is under 5 minutes.
            </span>{" "}
            You can still render it, but the voice clone has very little to learn
            from and the result will sound flatter. Re-record 10–15 minutes for a
            noticeably better persona.
          </p>
        </div>
      )}

      {optimal && (
        <div className="flex items-start gap-3 rounded-xl border border-mint/30 bg-mint/[0.05] p-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
          <p className="font-inter text-sm text-ink-200">
            Good length — this is enough footage for a strong voice clone and a
            stable lip-sync pass.
          </p>
        </div>
      )}
    </div>
  );
}

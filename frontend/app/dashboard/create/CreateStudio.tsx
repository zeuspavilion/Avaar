"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Lock, ScrollText, ServerCrash, TriangleAlert } from "lucide-react";
import ProcessingStatus from "../../components/ProcessingStatus";
import VideoResult from "../../components/VideoResult";
import VideoUpload from "../../components/VideoUpload";
import { UPLOAD_RULES } from "../../components/site/Guidelines";
import { planById } from "../../lib/plans";
import { planMinutes, useSession } from "../../lib/session";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "ru", label: "Russian" },
  { code: "zh-cn", label: "Chinese" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "ar", label: "Arabic" },
];

type Phase = "idle" | "uploading" | "processing" | "done" | "error";

/** ~150 spoken words per minute is a reasonable estimate for scripted delivery. */
function estimateMinutes(script: string): number {
  const words = script.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(0.1, Math.round((words / 150) * 10) / 10);
}

export default function CreateStudio() {
  const { user, addRender, updateRender } = useSession();

  const storageKey = "avaar.avatars.v1." + user?.email;
  type Avatar = { key: string; name: string };
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [selected, selectAvatar] = useState("");
  const [saveAvatar, setSaveAvatar] = useState(false);
  const [name, setName] = useState("");
  const [avatarNotice, setAvatarNotice] = useState("");
  useEffect(() => {
    selectAvatar("");
    try {
      const list = JSON.parse(localStorage.getItem(storageKey) || "[]");
      setAvatars(Array.isArray(list) ? list : []);
    } catch { setAvatars([]); }
  }, [storageKey]);
  const remember = useCallback((list: Avatar[]) => {
    setAvatars(list);
    try { localStorage.setItem(storageKey, JSON.stringify(list)); }
    catch { setAvatarNotice("Browser storage unavailable. Keep this page open to reuse the avatar."); }
  }, [storageKey]);
  async function removeAvatar() {
    if (!selected || !window.confirm("Delete this saved recording and its face and voice data? Finished videos will remain.")) return;
    const data = new FormData();
    data.append("avatar_key",selected);
    try {
      const response = await fetch(BACKEND_URL + "/avatar/remove", {method:"POST",body:data});
      if (!response.ok) throw new Error();
      remember(avatars.filter(a => a.key !== selected));
      selectAvatar("");
      setAvatarNotice("Saved avatar removed.");
    } catch { setAvatarNotice("Could not remove avatar. Check for active renders."); }
  }
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [quality, setQuality] = useState("ultra");
  const [voiceMode, setVoiceMode] = useState("v5");
  const [language, setLanguage] = useState("en");
  const [jobId, setJobId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Read the clip's real duration to validate the minimum reference length.
  useEffect(() => {
    if (!file) {
      setDuration(null);
      return;
    }
    const url = URL.createObjectURL(file);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => {
      setDuration(Number.isFinite(probe.duration) ? probe.duration : null);
      URL.revokeObjectURL(url);
    };
    probe.onerror = () => {
      setDuration(null);
      URL.revokeObjectURL(url);
    };
    probe.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const estimated = estimateMinutes(text);

  const handleSubmit = useCallback(async () => {
    if ((!file && !selected) || !text.trim()) return;

    setPhase("uploading");
    setErrorMsg("");

    const formData = new FormData();
    if (selected) formData.append("avatar_key",selected);
    else if (file) {
      formData.append("video",file);
      if (saveAvatar) formData.append("save_avatar","true");
    }
    formData.append("text", text.trim());
    formData.append("language", language);
    formData.append("mode", quality);
    if (language === "en") formData.append("voice_mode", voiceMode);

    try {
      const res = await fetch(`${BACKEND_URL}/process`, {
        method: "POST",
        body: formData,
        // No Content-Type header — the browser sets the multipart boundary
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          (err as { error?: string }).error ?? `Server error ${res.status}`,
        );
      }

      const data = (await res.json()) as { job_id: string; avatar_key?: string };
      if (saveAvatar && !selected && data.avatar_key) {
        remember([...avatars,{key:data.avatar_key,name:name.trim() || file?.name || "My presenter"}]);
        selectAvatar(data.avatar_key);
        setSaveAvatar(false);
        setFile(null);
        setName("");
      }
      setJobId(data.job_id);
      setPhase("processing");

      addRender({
        id: data.job_id,
        title: title.trim() || text.trim().slice(0, 48) + "…",
        script: text.trim().slice(0, 120),
        language,
        minutes: estimated,
        status: "processing",
      });
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.message
          : "Could not reach the render backend. Is FastAPI running on port 8000?";
      setErrorMsg(msg);
      setPhase("error");
    }
  }, [file, text, language, quality, title, estimated, addRender, selected, saveAvatar, avatars, name, remember]);

  const handleReset = useCallback(() => {
    setFile(null);
    setDuration(null);
    setTitle("");
    setText("");
    setJobId(null);
    setPhase("idle");
    setErrorMsg("");
  }, []);

  const onDone = useCallback(() => {
    if (jobId) updateRender(jobId, { status: "done" });
    setPhase("done");
  }, [jobId, updateRender]);

  const onError = useCallback(
    (msg: string) => {
      if (jobId) updateRender(jobId, { status: "error" });
      setErrorMsg(msg);
      setPhase("error");
    },
    [jobId, updateRender],
  );

  if (!user) return null;

  const plan = planById(user.plan);
  const included = planMinutes(user);
  const remaining = Math.max(0, Math.round((included - user.minutesUsed) * 10) / 10);

  // ── Locked: no minute pack ────────────────────────────────────────────────
  if (!plan) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-ink-700 bg-ink-900">
          <Lock className="h-6 w-6 text-ink-400" />
        </div>
        <h1 className="mt-8 font-podium text-3xl uppercase tracking-tight text-white">
          Studio locked
        </h1>
        <p className="mx-auto mt-4 max-w-md font-inter text-sm leading-relaxed text-ink-400">
          You need an active minute pack before you can render. Payments
          aren&apos;t live yet — choose a plan and access is granted straight
          away.
        </p>
        <Link
          href="/dashboard/plan"
          className="mt-8 inline-flex rounded-xl bg-accent px-8 py-4 font-inter text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-bright"
        >
          Choose a plan
        </Link>
      </div>
    );
  }

  const outOfMinutes = remaining <= 0;
  const canSubmit =
    (!!selected || (file !== null && (saveAvatar
      ? duration !== null && duration >= 59.95 && duration <= 300.05
      : duration === null || duration >= 3))) && text.trim().length > 0 && !outOfMinutes && phase === "idle";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-podium text-3xl uppercase tracking-tight text-white lg:text-4xl">
            Generate a video
          </h1>
          <p className="mt-2 font-inter text-sm text-ink-400">
            Upload your recording, write the script, and the pipeline handles the
            rest.
          </p>
        </div>
        <div className="rounded-xl border border-ink-800 bg-ink-900 px-5 py-3">
          <div className="font-inter text-[10px] uppercase tracking-widest text-ink-500">
            Minutes left
          </div>
          <div className="mt-1 font-inter text-lg font-bold text-white">
            {remaining}
            <span className="ml-1 font-normal text-ink-500">/ {included}</span>
          </div>
        </div>
      </div>

      {outOfMinutes && (
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-amber/30 bg-amber/[0.06] p-6 sm:flex-row sm:items-center">
          <TriangleAlert className="h-5 w-5 shrink-0 text-amber" />
          <p className="flex-1 font-inter text-sm text-ink-200">
            You&apos;ve used all {included} minutes on the {plan.name} pack. Top
            up to keep rendering.
          </p>
          <Link
            href="/dashboard/plan"
            className="shrink-0 rounded-xl bg-white px-5 py-3 font-inter text-[11px] font-semibold uppercase tracking-widest text-ink-950"
          >
            Buy more minutes
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        {/* ── Main column ── */}
        <div className="flex flex-col gap-6">
          {(phase === "idle" || phase === "uploading") && (
            <>
              <section className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6 lg:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 font-inter text-xs font-semibold text-accent-bright">
                    1
                  </span>
                  <h2 className="font-inter text-sm font-semibold uppercase tracking-widest text-white">
                    Choose your presenter
                  </h2>
                </div>
                <div className="mt-6">
                  <label className="block text-sm text-ink-200">
                    Recording
                    <select className="mt-2 w-full rounded-xl border border-ink-700 bg-black p-3 text-white"
                      value={selected} disabled={phase !== "idle"}
                      onChange={e => { selectAvatar(e.target.value); setAvatarNotice(""); }}>
                      <option value="">Upload a new recording</option>
                      {avatars.map(a => <option key={a.key} value={a.key}>{a.name}</option>)}
                    </select>
                  </label>
                  {selected ? (
                    <div className="mt-4 space-y-3 text-sm text-ink-300">
                      <p>Ready for a new script. Ultra Quality reuses prepared face data and keeps the movements in the recording.</p>
                      <button type="button" disabled={phase !== "idle"} className="text-red-300 underline" onClick={removeAvatar}>Delete saved avatar</button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-4">
                      <VideoUpload file={file} duration={duration} onFileChange={setFile} />
                      <label className="flex items-start gap-3 text-sm text-white">
                        <input type="checkbox" className="mt-1" checked={saveAvatar} disabled={phase !== "idle"}
                          onChange={e => setSaveAvatar(e.target.checked)} />
                        Save my avatar on this computer for future scripts
                      </label>
                      {saveAvatar && <>
                        <input aria-label="Avatar name" className="w-full rounded-xl border border-ink-700 bg-black p-3 text-white"
                          placeholder="Presenter name" value={name} maxLength={60} onChange={e => setName(e.target.value)} />
                        <p className="text-sm text-ink-300">Use 1–5 minutes of authorised footage. When you render, the app stores the recording and derived face and voice data locally. This browser profile holds the access key. Use a private device.</p>
                        {duration !== null && (duration < 59.95 || duration > 300.05) &&
                          <p role="alert" className="text-sm text-amber-300">Choose a 1–5 minute video or turn off saving for a single render.</p>}
                      </>}
                    </div>
                  )}
                  {avatarNotice && <p role="status" className="mt-3 text-sm text-ink-300">{avatarNotice}</p>}
                </div>
              </section>

              <section className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6 lg:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 font-inter text-xs font-semibold text-accent-bright">
                    2
                  </span>
                  <h2 className="font-inter text-sm font-semibold uppercase tracking-widest text-white">
                    Write the script
                  </h2>
                </div>

                <div className="mt-6 flex flex-col gap-5">
                  <label className="flex flex-col gap-2">
                    <span className="font-inter text-[11px] uppercase tracking-widest text-ink-400">
                      Project name (optional)
                    </span>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Module 4 — Thermodynamics"
                      className="w-full rounded-xl border border-ink-700 bg-ink-900 px-4 py-3.5 font-inter text-sm text-white placeholder-ink-600 transition-colors focus:border-accent focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-2">
                    <span className="font-inter text-[11px] uppercase tracking-widest text-ink-400">
                      What should your avatar say?
                    </span>
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      rows={8}
                      placeholder="Type the exact words your avatar should deliver. Punctuation matters — it shapes the pacing of the cloned voice."
                      className="w-full resize-none rounded-xl border border-ink-700 bg-ink-900 p-4 font-inter text-sm leading-relaxed text-white placeholder-ink-600 transition-colors focus:border-accent focus:outline-none"
                    />
                    <span className="font-inter text-xs text-ink-500">
                      {text.trim().split(/\s+/).filter(Boolean).length} words · ≈{" "}
                      {estimated} min of video · counts against your pack
                    </span>
                  </label>

                  <label className="flex flex-col gap-2">
                    <span className="font-inter text-[11px] uppercase tracking-widest text-ink-400">
                      Output language
                    </span>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full rounded-xl border border-ink-700 bg-ink-900 px-4 py-3.5 font-inter text-sm text-white transition-colors focus:border-accent focus:outline-none"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {language === "en" && (
                    <label className="flex flex-col gap-2 text-sm text-white">
                      English voice
                      <select className="rounded-xl border border-ink-700 bg-black px-4 py-3" value={voiceMode} onChange={e => setVoiceMode(e.target.value)}>
                        <option value="v5">V5 · Voice match</option>
                        <option value="direct">Direct · Single take</option>
                      </select>
                      <span className="font-inter text-xs text-ink-500">
                        Direct uses the original recording for a faster take. Video quality stays the same.
                      </span>
                    </label>
                  )}
                  <label className="flex flex-col gap-2 text-sm text-white">
                    Render quality
                    <select className="rounded-xl border border-ink-700 bg-black px-4 py-3" value={quality} onChange={e => setQuality(e.target.value)}>
                      <option value="preview">Fast Preview</option>
                      <option value="balanced">Balanced</option>
                      <option value="ultra">Ultra Quality</option>
                    </select>
                    <span className="font-inter text-xs text-ink-500">
                      Your cloned voice speaks the chosen language — write the
                      script in that language too.
                    </span>
                  </label>
                </div>
              </section>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="rounded-xl bg-accent py-5 font-inter text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-bright disabled:cursor-not-allowed disabled:bg-ink-800 disabled:text-ink-600"
              >
                {phase === "uploading"
                  ? "Uploading your video…"
                  : "Start rendering"}
              </button>
            </>
          )}

          {phase === "processing" && jobId && (
            <ProcessingStatus
              jobId={jobId}
              backendUrl={BACKEND_URL}
              onCancelled={() => {
                updateRender(jobId, { status: "cancelled" });
                setJobId(null);
                setPhase("idle");
              }}
              onDone={onDone}
              onError={onError}
            />
          )}

          {phase === "done" && jobId && (
            <VideoResult
              jobId={jobId}
              backendUrl={BACKEND_URL}
              onReset={handleReset}
            />
          )}

          {phase === "error" && (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/[0.07] p-8">
              <div className="flex items-center gap-3">
                <ServerCrash className="h-5 w-5 text-red-400" />
                <h2 className="font-inter text-sm font-semibold uppercase tracking-widest text-red-300">
                  Render failed
                </h2>
              </div>
              <p className="mt-4 font-inter text-sm leading-relaxed text-red-200/90">
                {errorMsg}
              </p>
              <p className="mt-4 font-inter text-xs leading-relaxed text-ink-400">
                Failed jobs are never charged against your minutes. If the
                backend is unreachable, start it with{" "}
                <code className="rounded bg-ink-850 px-1.5 py-0.5 font-mono text-[11px] text-ink-300">
                  uvicorn main:app --reload
                </code>{" "}
                inside the <span className="text-ink-300">backend/</span> folder.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 rounded-xl border border-ink-600 px-6 py-3 font-inter text-[11px] font-semibold uppercase tracking-widest text-white transition-colors hover:bg-white/5"
              >
                Start over
              </button>
            </div>
          )}
        </div>

        {/* ── Rules sidebar ── */}
        <aside className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6 lg:sticky lg:top-24 lg:p-8">
          <div className="flex items-center gap-2 font-inter text-[11px] uppercase tracking-[0.25em] text-ink-500">
            <ScrollText className="h-4 w-4" />
            Recording rules
          </div>
          <p className="mt-4 font-inter text-sm leading-relaxed text-ink-400">
            Your output quality is decided almost entirely by your upload. Follow
            these and the persona holds up.
          </p>

          <ul className="mt-6 space-y-5">
            {UPLOAD_RULES.slice(0, 6).map((rule, i) => (
              <li key={rule.title} className="flex gap-3">
                <span className="font-podium text-xs text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="font-inter text-sm font-medium text-white">
                    {rule.title}
                  </div>
                  <p className="mt-1 font-inter text-xs leading-relaxed text-ink-500">
                    {rule.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <Link
            href="/#guidelines"
            className="mt-7 block border-t border-ink-800 pt-5 font-inter text-xs font-semibold uppercase tracking-widest text-accent-bright hover:text-white"
          >
            Read all 8 rules →
          </Link>
        </aside>
      </div>
    </div>
  );
}

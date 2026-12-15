"use client";

import { AlertTriangle, Check, Timer, X } from "lucide-react";
import Reveal from "./Reveal";

export const UPLOAD_RULES = [
  {
    title: "Upload more than 5 minutes of footage",
    body: "Five minutes is the floor for a usable persona. Below that the voice clone has too little material to learn your pitch range and cadence, and the output starts sounding flat.",
  },
  {
    title: "The longer the video, the better the result",
    body: "Ten to fifteen minutes is the sweet spot. More footage means more mouth shapes, more head angles and a richer voice reference — the model has more of you to work with, so the avatar looks and sounds more like you.",
  },
  {
    title: "Use a plain white or solid background",
    body: "A clean, evenly lit backdrop keeps face detection stable. Busy rooms, moving people, posters and strong patterns behind you all make the lip-sync pass work harder and can introduce artefacts.",
  },
  {
    title: "Record clear, single-speaker audio",
    body: "One voice only, no background music, no TV, no traffic. Use a lapel mic or a decent phone mic in a quiet room. Audio quality is the single biggest factor in how convincing the cloned voice sounds.",
  },
  {
    title: "Face the camera and stay in frame",
    body: "Keep your face centred and fully visible for the whole recording. Don't leave frame, don't turn away for long stretches, and keep your mouth unobstructed — no hands over the face, no mic in front of your lips.",
  },
  {
    title: "Speak naturally at a steady pace",
    body: "Talk the way you'd talk on camera normally. Read something neutral if you like — the words don't matter, only the way you say them. Avoid long silences and avoid shouting.",
  },
  {
    title: "Good, even lighting on your face",
    body: "Front-facing soft light. Avoid backlighting from a window behind you, harsh shadows across half your face, and colour-shifting light sources that change mid-recording.",
  },
  {
    title: "Hold reasonably still",
    body: "Natural gestures are fine. Rapid movement, walking, hand-held wobble and quick cuts are not — the lip-sync pass works best on stable framing.",
  },
];

const DO = [
  "1080p, 25–30 fps, MP4",
  "Plain white / solid backdrop",
  "Lapel or external mic",
  "Face centred, well lit",
  "One speaker, one take",
  "10–15 minutes of footage",
];

const DONT = [
  "Background music or chatter",
  "Multiple people on screen",
  "Heavy filters or beauty effects",
  "Walking, panning or jump cuts",
  "Hands or mic covering the mouth",
  "Under 5 minutes of footage",
];

export default function Guidelines() {
  return (
    <section id="guidelines" className="bg-ink-900 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-accent" />
            <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-accent-bright">
              Recording rules
            </span>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h2 className="mt-6 max-w-3xl font-podium text-[clamp(2rem,5vw,4rem)] uppercase leading-[0.95] tracking-tight text-white">
            Your output is only as good as your upload.
          </h2>
        </Reveal>

        <Reveal delay={140}>
          <p className="mt-6 max-w-2xl font-inter text-base leading-relaxed text-ink-400">
            Every complaint about AI avatars looking uncanny traces back to the
            source footage. Follow these rules once, get a persona you can reuse
            for a year. Ignore them and no amount of processing will save the
            result.
          </p>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-10 flex items-start gap-4 rounded-2xl border border-amber/30 bg-amber/5 p-6">
            <Timer className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
            <p className="font-inter text-sm leading-relaxed text-ink-200">
              <span className="font-semibold text-amber">
                The one rule that matters most:
              </span>{" "}
              upload a video longer than five minutes. Anything shorter and the
              voice clone is working from scraps. Ten minutes or more of clear,
              front-facing, single-speaker footage on a plain background gives you
              the best persona this system can build.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-ink-800 bg-ink-800 sm:grid-cols-2">
          {UPLOAD_RULES.map((rule, i) => (
            <Reveal key={rule.title} delay={(i % 2) * 80} className="bg-ink-900">
              <div className="h-full p-8">
                <div className="flex items-baseline gap-3">
                  <span className="font-podium text-sm text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-inter text-base font-semibold text-white">
                    {rule.title}
                  </h3>
                </div>
                <p className="mt-3 pl-8 font-inter text-sm leading-relaxed text-ink-400">
                  {rule.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-mint/25 bg-mint/[0.04] p-8">
              <div className="flex items-center gap-2 font-inter text-[11px] uppercase tracking-[0.25em] text-mint">
                <Check className="h-4 w-4" /> Do this
              </div>
              <ul className="mt-6 space-y-3">
                {DO.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 font-inter text-sm text-ink-200"
                  >
                    <Check className="h-4 w-4 shrink-0 text-mint" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="h-full rounded-2xl border border-ink-700 bg-ink-850/60 p-8">
              <div className="flex items-center gap-2 font-inter text-[11px] uppercase tracking-[0.25em] text-ink-400">
                <AlertTriangle className="h-4 w-4" /> Avoid this
              </div>
              <ul className="mt-6 space-y-3">
                {DONT.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 font-inter text-sm text-ink-300"
                  >
                    <X className="h-4 w-4 shrink-0 text-ink-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal delay={60}>
          <p className="mt-10 max-w-3xl font-inter text-xs leading-relaxed text-ink-500">
            Consent notice — upload only footage of yourself, or footage you have
            explicit written permission to clone. Persona AI is built for people
            replicating their own likeness. Creating avatars of other people
            without their consent is a violation of the terms of use and the
            account will be terminated.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

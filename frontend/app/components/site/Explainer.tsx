"use client";

import {
  AudioLines,
  Blocks,
  Braces,
  Clapperboard,
  Fingerprint,
  Languages,
  ScanFace,
  Sparkles,
  Type,
} from "lucide-react";
import Reveal from "./Reveal";

const PILLARS = [
  {
    icon: ScanFace,
    title: "Face identity",
    body: "Every frame of your footage is run through a face-detection pass that isolates your mouth region and jaw movement. That becomes the visual half of your persona — your expressions, your head motion, your framing, untouched.",
  },
  {
    icon: Fingerprint,
    title: "Voice identity",
    body: "Roughly 30 seconds of clean speech is enough for the voice model to learn your timbre, pace and accent. Persona AI extracts a speaker embedding — a mathematical fingerprint of how you sound — and reuses it for every future script.",
  },
  {
    icon: Type,
    title: "Script control",
    body: "You never re-record. You type. The new script is synthesised in your cloned voice, then the video is re-animated so the lips match the new words frame by frame. What you type is what your avatar says.",
  },
  {
    icon: Languages,
    title: "Cross-language delivery",
    body: "The same persona can speak English, Hindi, Spanish, French, German, Italian, Portuguese, Russian, Chinese, Japanese, Korean and Arabic — still in your voice, not a stock narrator's. Write the script in the language you pick; the app does not translate.",
  },
];

export default function Explainer() {
  return (
    <section id="what-is-it" className="relative bg-ink-950 py-16 sm:py-24 lg:py-32">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-accent" />
            <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-accent-bright">
              What is a persona
            </span>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h2 className="mt-6 max-w-4xl font-podium text-[clamp(2rem,5vw,4rem)] uppercase leading-[0.95] tracking-tight text-white">
            Your face and your voice, turned into a text box you type into.
          </h2>
        </Reveal>

        <Reveal delay={140}>
          <p className="mt-8 max-w-2xl font-inter text-base leading-relaxed text-ink-300">
            A <span className="text-white">persona</span> is a reusable digital
            copy of a real person. You give Persona AI one honest recording of
            yourself speaking clearly in a single continuous take.
            From that single upload the system builds two things: a{" "}
            <span className="text-white">voice clone</span> that can say anything,
            and a <span className="text-white">visual model</span> of your mouth
            that can be re-animated to match it.
          </p>
        </Reveal>

        <Reveal delay={200}>
          <p className="mt-5 max-w-2xl font-inter text-base leading-relaxed text-ink-300">
            After that, producing a video stops looking like filming and starts
            looking like writing. Need forty course lessons? Type forty scripts.
            Need the same launch video in Hindi, Spanish and Arabic? Write the
            script in each language and change the language dropdown. Your
            persona shows up on camera every
            time — same face, same voice, same energy — without you booking a
            studio, fixing your hair, or re-shooting because one line changed.
          </p>
        </Reveal>

        {/* Pillars */}
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-ink-800 bg-ink-800 sm:grid-cols-2">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.title} delay={i * 90} className="bg-ink-900">
              <div className="hover-lift group h-full p-8 hover:bg-ink-850/70 lg:p-10">
                <pillar.icon className="lift-icon h-6 w-6 text-accent-bright" />
                <h3 className="mt-5 font-inter text-lg font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-3 font-inter text-sm leading-relaxed text-ink-400">
                  {pillar.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Before / after contrast */}
        <div className="mt-20 grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="hover-lift h-full rounded-2xl border border-ink-800 bg-ink-900/60 p-8 lg:p-10">
              <div className="flex items-center gap-2 font-inter text-[11px] uppercase tracking-[0.25em] text-ink-500">
                <Clapperboard className="h-4 w-4" />
                The old way
              </div>
              <ul className="mt-6 space-y-4 font-inter text-sm text-ink-400">
                {[
                  "Book a studio, set up lights, fix the mic.",
                  "Shoot 40 minutes of footage for 4 usable minutes.",
                  "One wrong number in the script means a full re-shoot.",
                  "A second language means hiring a second voice artist.",
                  "Cost and time scale linearly with every extra video.",
                ].map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="hover-lift h-full rounded-2xl border border-accent/30 bg-gradient-to-br from-accent-dim/25 via-ink-900 to-ink-900 p-8 lg:p-10">
              <div className="flex items-center gap-2 font-inter text-[11px] uppercase tracking-[0.25em] text-accent-bright">
                <Sparkles className="h-4 w-4" />
                With Persona AI
              </div>
              <ul className="mt-6 space-y-4 font-inter text-sm text-ink-200">
                {[
                  "Record yourself properly exactly once.",
                  "Every future video is a text box and a submit button.",
                  "A script change is a re-type, not a re-shoot.",
                  "Twelve languages, all still in your own voice.",
                  "Cost per video collapses as your volume goes up.",
                ].map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent-bright" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* Under the hood */}
        <Reveal delay={60}>
          <div className="mt-20 rounded-2xl border border-ink-800 bg-ink-900/60 p-8 lg:p-12">
            <div className="flex items-center gap-2 font-inter text-[11px] uppercase tracking-[0.25em] text-ink-500">
              <Braces className="h-4 w-4" />
              Under the hood
            </div>
            <div className="mt-8 grid gap-8 sm:grid-cols-3">
              {[
                {
                  icon: AudioLines,
                  name: "Fish Speech 1.5 + XTTS-v2",
                  role: "Voice cloning. Learns your speaker from a short reference clip and synthesises new speech in your voice. English uses Fish Speech 1.5 with best-of-three voice matching, with XTTS-v2 as fallback.",
                },
                {
                  icon: ScanFace,
                  name: "MuseTalk 1.5",
                  role: "Real-time lip synchronisation. Re-generates the mouth region of every frame so it matches the new audio track, and keeps your recording's resolution and frame rate.",
                },
                {
                  icon: Blocks,
                  name: "GPU render queue",
                  role: "Jobs run one at a time on the local GPU with live progress, RAM and GPU memory. Each finished MP4 stays in your library.",
                },
              ].map((tech) => (
                <div key={tech.name} className="group">
                  <tech.icon className="lift-icon h-5 w-5 text-accent-bright" />
                  <div className="mt-4 font-inter text-sm font-semibold uppercase tracking-widest text-white">
                    {tech.name}
                  </div>
                  <p className="mt-2 font-inter text-sm leading-relaxed text-ink-400">
                    {tech.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

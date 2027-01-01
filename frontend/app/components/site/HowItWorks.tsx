"use client";

import { FileVideo, MessageSquareText, Cpu, Download } from "lucide-react";
import Reveal from "./Reveal";

const STEPS = [
  {
    n: "01",
    icon: FileVideo,
    title: "Upload one recording",
    body: "Record one clear voice in a steady shot with soft light. Include enough footage to cover the new script.",
    detail: "MP4 with clear speech",
  },
  {
    n: "02",
    icon: MessageSquareText,
    title: "Write the new script",
    body: "Type what your avatar should say and pick the output language. Write the script in that language yourself — the app does not translate. No re-recording, no voice artist, no studio booking.",
    detail: "12 languages supported",
  },
  {
    n: "03",
    icon: Cpu,
    title: "The pipeline runs",
    body: "Audio is extracted, your voice is cloned, the new speech is synthesised, and every frame's mouth region is re-animated to match it. Live progress the whole way.",
    detail: "Minutes on GPU, one job at a time",
  },
  {
    n: "04",
    icon: Download,
    title: "Download and publish",
    body: "A finished MP4 at your recording's resolution and frame rate, no watermark, ready for YouTube, Instagram, your LMS, or a client deliverable.",
    detail: "MP4 · no watermark",
  },
];

/** Nodes of the render pipeline, drawn as an SVG flow diagram. */
const NODES = [
  { x: 40, label: "Your video", sub: "input.mp4", tone: "in" },
  { x: 250, label: "Audio extract", sub: "ffmpeg → wav", tone: "proc" },
  { x: 460, label: "Voice clone", sub: "Fish Speech / XTTS-v2", tone: "proc" },
  { x: 670, label: "Lip sync", sub: "MuseTalk 1.5", tone: "proc" },
  { x: 880, label: "Your avatar", sub: "output.mp4", tone: "out" },
];

function PipelineDiagram() {
  return (
    <div className="scrollbar-none max-w-full overflow-x-auto rounded-2xl border border-ink-800 bg-ink-900/60 p-6 sm:p-10">
      <svg
        viewBox="0 0 1060 300"
        className="h-auto w-full min-w-[860px]"
        role="img"
        aria-label="Persona AI render pipeline: your video and your script flow through audio extraction, voice cloning and lip sync to produce your avatar video."
      >
        <defs>
          <linearGradient id="flow-in" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22222b" />
            <stop offset="100%" stopColor="#16161c" />
          </linearGradient>
          <linearGradient id="flow-out" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4a34b8" />
            <stop offset="100%" stopColor="#7c5cff" />
          </linearGradient>
        </defs>

        {/* Connectors */}
        {NODES.slice(0, -1).map((node, i) => (
          <g key={`c-${i}`}>
            <line
              x1={node.x + 140}
              y1={120}
              x2={NODES[i + 1].x}
              y2={120}
              stroke="#32323d"
              strokeWidth="2"
            />
            <line
              x1={node.x + 140}
              y1={120}
              x2={NODES[i + 1].x}
              y2={120}
              stroke="#7c5cff"
              strokeWidth="2"
              strokeDasharray="6 18"
              className="animate-dash-flow"
            />
            <polygon
              points={`${NODES[i + 1].x - 8},114 ${NODES[i + 1].x},120 ${NODES[i + 1].x - 8},126`}
              fill="#7c5cff"
            />
          </g>
        ))}

        {/* Script branch feeding the voice-clone node */}
        <rect
          x={400}
          y={228}
          width={200}
          height={54}
          rx={10}
          fill="#0f0f13"
          stroke="#7c5cff"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <text
          x={500}
          y={250}
          textAnchor="middle"
          fill="#c7c7d4"
          fontSize="15"
          fontWeight="600"
        >
          Your new script
        </text>
        <text x={500} y={269} textAnchor="middle" fill="#6e6e80" fontSize="12">
          text + target language
        </text>
        <line
          x1={500}
          y1={228}
          x2={500}
          y2={162}
          stroke="#7c5cff"
          strokeWidth="2"
          strokeDasharray="6 10"
        />
        <polygon points="494,168 500,158 506,168" fill="#7c5cff" />

        {/* Nodes */}
        {NODES.map((node) => {
          const isOut = node.tone === "out";
          return (
            <g key={node.label}>
              <rect
                x={node.x}
                y={80}
                width={140}
                height={80}
                rx={12}
                fill={isOut ? "url(#flow-out)" : "url(#flow-in)"}
                stroke={isOut ? "#9a80ff" : "#32323d"}
                strokeWidth="1.5"
              />
              <text
                x={node.x + 70}
                y={112}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="15"
                fontWeight="600"
              >
                {node.label}
              </text>
              <text
                x={node.x + 70}
                y={134}
                textAnchor="middle"
                fill={isOut ? "#e4dcff" : "#6e6e80"}
                fontSize="12"
              >
                {node.sub}
              </text>
            </g>
          );
        })}

        {/* Stage labels */}
        <text x={110} y={44} textAnchor="middle" fill="#4a4a58" fontSize="11" letterSpacing="2">
          INPUT
        </text>
        <text x={530} y={44} textAnchor="middle" fill="#4a4a58" fontSize="11" letterSpacing="2">
          GPU PIPELINE
        </text>
        <text x={950} y={44} textAnchor="middle" fill="#4a4a58" fontSize="11" letterSpacing="2">
          OUTPUT
        </text>
      </svg>
    </div>
  );
}

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-ink-900 py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-accent" />
            <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-accent-bright">
              How it works
            </span>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h2 className="mt-6 max-w-3xl font-podium text-[clamp(2rem,5vw,4rem)] uppercase leading-[0.95] tracking-tight text-white">
            Four steps. One of them involves a camera.
          </h2>
        </Reveal>

        <Reveal delay={140}>
          <p className="mt-6 max-w-2xl font-inter text-base leading-relaxed text-ink-400">
            The whole system is deliberately boring to use. You upload, you type,
            you wait a few minutes, you download. Everything difficult happens on
            the GPU while you do something else.
          </p>
        </Reveal>

        {/* Steps */}
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-ink-800 bg-ink-800 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 90} className="bg-ink-900">
              <div className="hover-lift group h-full p-8">
                <div className="flex items-center justify-between">
                  <span className="font-podium text-4xl text-ink-700 transition-colors duration-500 group-hover:text-accent/70">
                    {step.n}
                  </span>
                  <step.icon className="h-5 w-5 text-accent-bright transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-6 group-hover:scale-110" />
                </div>
                <h3 className="mt-6 font-inter text-base font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-3 font-inter text-sm leading-relaxed text-ink-400">
                  {step.body}
                </p>
                <div className="mt-6 border-t border-ink-800 pt-4 font-inter text-[11px] uppercase tracking-widest text-ink-500">
                  {step.detail}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Diagram */}
        <Reveal delay={60}>
          <div className="mt-16">
            <div className="mb-4 font-inter text-[11px] uppercase tracking-[0.25em] text-ink-500">
              The render pipeline
            </div>
            <PipelineDiagram />
            <p className="mt-4 font-inter text-xs text-ink-500">
              Scroll the diagram horizontally on smaller screens.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

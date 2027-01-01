"use client";

import { BadgeCheck, Flag, IndianRupee, ShieldCheck } from "lucide-react";
import Reveal from "./Reveal";

const MARQUEE_ITEMS = [
  "India's only Persona AI avatar platform",
  "Voice cloning in your own voice",
  "12 output languages",
  "Frame-accurate lip sync",
  "No watermark on exports",
  "Priced in rupees",
];

const POINTS = [
  {
    icon: Flag,
    title: "The only one in India",
    body: "There is no other Indian platform doing dedicated Persona AI avatars — voice clone and lip sync together, on your own footage. Everything else is either a foreign subscription or a stock-avatar tool that doesn't use your face at all.",
  },
  {
    icon: IndianRupee,
    title: "Rupee pricing, no forex surprises",
    body: "One-time minute packs billed in INR. No dollar subscription that quietly doubles at renewal, no card declines, no per-seat maths.",
  },
  {
    icon: ShieldCheck,
    title: "Your footage stays yours",
    body: "Your uploads and generated personas belong to you. Nothing is used to train shared public models, and saved avatars can be deleted from the studio at any time.",
  },
];

export default function IndiaBand() {
  return (
    <section className="relative overflow-hidden border-y border-ink-800 bg-ink-950 py-16 sm:py-24">
      {/* Marquee strip */}
      <div className="marquee-group relative flex overflow-hidden border-y border-ink-800/80 bg-ink-900/40 py-4">
        <div className="animate-marquee flex shrink-0 items-center gap-8 whitespace-nowrap pr-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-8">
              <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-ink-400">
                {item}
              </span>
              <BadgeCheck className="h-4 w-4 text-accent" />
            </span>
          ))}
        </div>
        <div
          aria-hidden
          className="animate-marquee flex shrink-0 items-center gap-8 whitespace-nowrap pr-8"
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-8">
              <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-ink-400">
                {item}
              </span>
              <BadgeCheck className="h-4 w-4 text-accent" />
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-7xl px-6 sm:px-10 lg:px-16">
        <Reveal>
          <h2 className="max-w-4xl font-podium text-[clamp(1.8rem,4.5vw,3.4rem)] uppercase leading-[0.95] tracking-tight text-white">
            The only Persona AI avatar platform in India.
          </h2>
        </Reveal>

        <Reveal delay={100}>
          <p className="mt-6 max-w-2xl font-inter text-base leading-relaxed text-ink-400">
            Not a reseller, not a wrapper on someone else&apos;s avatar library.
            Persona AI is an Indian product that clones your face and your voice
            from your own recording — the first and, as of today, the only one of
            its kind in the country.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {POINTS.map((point, i) => (
            <Reveal key={point.title} delay={i * 90}>
              <div className="hover-lift group h-full rounded-2xl border border-ink-800 bg-ink-900/60 p-8">
                <point.icon className="lift-icon h-6 w-6 text-accent-bright" />
                <h3 className="mt-5 font-inter text-base font-semibold text-white">
                  {point.title}
                </h3>
                <p className="mt-3 font-inter text-sm leading-relaxed text-ink-400">
                  {point.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

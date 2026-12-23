"use client";

import Link from "next/link";
import { ArrowUpRight, Award, Crown } from "lucide-react";
import Navbar from "./Navbar";

const HERO_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260606_154941_df1a96e1-a06f-450c-bd02-d863414cc1a0.mp4";

const STATS = [
  { value: "12", label: "Output languages" },
  { value: "1", label: "Video to clone you" },
  { value: "#1", label: "Persona AI in India" },
];

export default function Hero() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden">
      {/* Background video */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={HERO_VIDEO}
        autoPlay
        muted
        loop
        playsInline
      />

      {/* Legibility scrims — vertical for the nav/edges, horizontal for the copy */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50" />

      <Navbar />

      {/* Hero content */}
      {/* min-h-screen rather than h-full so a short viewport grows instead of clipping */}
      <div className="relative z-20 flex min-h-screen items-center px-6 pb-16 pt-28 sm:px-10 lg:px-16 lg:pb-20 lg:pt-32">
        <div className="w-full max-w-3xl">
          {/* Tagline */}
          <div className="animate-fade-up mb-6 flex items-center gap-2 lg:mb-8">
            <Crown className="h-4 w-4 text-white/70" />
            <span className="font-inter text-xs uppercase tracking-[0.3em] text-white/70 sm:text-sm">
              India&apos;s only AI persona studio
            </span>
          </div>

          {/* Heading */}
          <h1 className="animate-fade-up-delay-1 font-podium uppercase leading-[0.92] tracking-tight text-white">
            <span className="block text-[clamp(2.6rem,6.4vw,6rem)]">Film once.</span>
            <span className="block text-[clamp(2.6rem,6.4vw,6rem)]">Speak forever.</span>
            <span className="block text-[clamp(2.6rem,6.4vw,6rem)]">Scale endlessly.</span>
          </h1>

          {/* Subtext */}
          <p className="animate-fade-up-delay-2 mt-6 max-w-md font-inter text-sm leading-relaxed text-white/70 sm:text-base lg:mt-8">
            Persona AI clones your face and your voice from a single recording.
            <br />
            Type a new script and your avatar delivers it — lip-synced, in your
            own voice, in <span className="font-semibold text-white">12 languages</span>.
          </p>

          {/* CTA row */}
          <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-4 sm:gap-6 lg:mt-10">
            <Link
              href="/register"
              className="group flex items-center gap-2 bg-black px-5 py-3 font-inter text-[11px] uppercase tracking-widest text-white transition-colors hover:bg-neutral-900 sm:px-7 sm:py-4 sm:text-xs"
            >
              Create your avatar
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <div className="hidden items-center gap-3 sm:flex">
              <Award className="h-8 w-8 text-white/50" />
              <div className="font-inter text-xs uppercase tracking-wider text-white/60">
                <div>First &amp; only</div>
                <div>Persona AI in India</div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="animate-fade-up-delay-4 mt-8 flex flex-wrap gap-6 sm:mt-9 sm:gap-12 lg:mt-11 lg:gap-16">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <div className="font-inter text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {stat.value}
                </div>
                <div className="mt-1 font-inter text-[9px] uppercase tracking-widest text-white/50 sm:text-xs">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="animate-fade-in-delay absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <span className="font-inter text-[10px] uppercase tracking-[0.3em] text-white/40">
          Scroll
        </span>
        <div className="h-10 w-px bg-gradient-to-b from-white/50 to-transparent" />
      </div>
    </section>
  );
}

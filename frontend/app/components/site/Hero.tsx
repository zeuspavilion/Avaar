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
    <section className="relative min-h-svh w-full overflow-hidden">
      {/* Background video — static frame, no CSS animation on top, so the loop stays smooth */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={HERO_VIDEO}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
      />

      {/* Legibility scrims — vertical for the nav/edges, horizontal for the copy */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/20 sm:via-black/45 sm:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/55" />

      <Navbar />

      {/* Hero content */}
      <div className="relative z-20 flex min-h-svh items-center px-6 pb-20 pt-28 sm:px-10 sm:pb-24 sm:pt-32 lg:px-16 lg:pb-24 lg:pt-32">
        <div className="w-full max-w-3xl">
          {/* Tagline */}
          <div className="animate-fade-up mb-5 flex items-center gap-2 lg:mb-7">
            <Crown className="h-4 w-4 text-accent-bright" />
            <span className="font-inter text-[10px] uppercase tracking-[0.28em] text-white/75 sm:text-sm sm:tracking-[0.3em]">
              India&apos;s only AI persona studio
            </span>
          </div>

          {/* Heading */}
          <h1 className="animate-fade-up-delay-1 font-podium uppercase leading-[0.94] tracking-tight text-white">
            <span className="block text-[clamp(2.15rem,6.2vw,6rem)]">Film once.</span>
            <span className="block text-[clamp(2.15rem,6.2vw,6rem)]">Speak forever.</span>
            <span className="text-gradient block text-[clamp(2.15rem,6.2vw,6rem)]">
              Scale endlessly.
            </span>
          </h1>

          {/* Subtext */}
          <p className="animate-fade-up-delay-2 mt-5 max-w-md font-inter text-[13px] leading-relaxed text-white/75 sm:mt-6 sm:text-base lg:mt-8">
            Persona AI clones your face and your voice from a single recording.
            <br className="hidden sm:block" /> Type a new script and your avatar
            delivers it — lip-synced, in your own voice, in{" "}
            <span className="font-semibold text-white underline decoration-accent-bright/70 decoration-2 underline-offset-4">
              12 languages
            </span>
            .
          </p>

          {/* CTA row */}
          <div className="animate-fade-up-delay-3 mt-7 flex flex-wrap items-center gap-4 sm:mt-8 sm:gap-6 lg:mt-10">
            <Link
              href="/register"
              className="btn-shine group flex items-center gap-2 bg-white px-6 py-3.5 font-inter text-[11px] font-semibold uppercase tracking-widest text-ink-950 shadow-[0_14px_44px_-16px_rgba(124,92,255,0.9)] sm:px-7 sm:py-4 sm:text-xs"
            >
              Create your avatar
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:-translate-y-1" />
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
          <div className="animate-fade-up-delay-4 mt-8 flex flex-wrap gap-x-7 gap-y-5 sm:mt-9 sm:gap-12 lg:mt-11 lg:gap-16">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="group transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1"
              >
                <div className="font-inter text-2xl font-bold tracking-tight text-white transition-colors duration-300 group-hover:text-accent-bright sm:text-4xl lg:text-5xl">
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
      <div className="animate-fade-in-delay absolute bottom-7 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <span className="font-inter text-[10px] uppercase tracking-[0.3em] text-white/40">
          Scroll
        </span>
        <div className="animate-scroll-cue h-10 w-px bg-gradient-to-b from-white/70 to-transparent" />
      </div>
    </section>
  );
}

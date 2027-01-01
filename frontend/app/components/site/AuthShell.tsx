"use client";

import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";

const HERO_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260606_154941_df1a96e1-a06f-450c-bd02-d863414cc1a0.mp4";

const POINTS = [
  "One recording becomes an unlimited avatar",
  "Your own cloned voice, in 12 languages",
  "Frame-accurate lip sync on GPU",
  "MP4 at your recording's resolution, no watermark",
];

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={HERO_VIDEO}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/40" />

        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" className="flex flex-col leading-none">
            <span className="font-podium text-3xl font-bold uppercase tracking-wider text-white">
              Persona AI
            </span>
            <span className="mt-1 font-inter text-[10px] uppercase tracking-[0.28em] text-white/50">
              by Abhishek & Zia
            </span>
          </Link>

          <div>
            <h2 className="font-podium text-[clamp(2rem,3.5vw,3.4rem)] uppercase leading-[0.95] tracking-tight text-white">
              Film once.
              <br />
              Speak forever.
            </h2>
            <ul className="mt-8 space-y-3">
              {POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 font-inter text-sm text-white/70"
                >
                  <Check className="h-4 w-4 shrink-0 text-accent-bright" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <p className="font-inter text-[11px] uppercase tracking-[0.25em] text-white/35">
            India&apos;s only Persona AI avatar platform
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col justify-center bg-ink-950 px-6 py-12 sm:px-12 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2 font-inter text-xs uppercase tracking-widest text-ink-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to site
          </Link>

          <div className="lg:hidden">
            <div className="font-podium text-2xl font-bold uppercase tracking-wider text-white">
              Persona AI
            </div>
            <div className="mt-1 mb-8 font-inter text-[10px] uppercase tracking-[0.28em] text-ink-500">
              by Abhishek & Zia
            </div>
          </div>

          <h1 className="font-podium text-4xl uppercase tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-3 font-inter text-sm text-ink-400">{subtitle}</p>

          <div className="mt-10">{children}</div>
        </div>
      </div>
    </div>
  );
}

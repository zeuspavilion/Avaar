"use client";

import { Quote, Star } from "lucide-react";
import Reveal from "./Reveal";

/**
 * Placeholder testimonials — replace with real, attributed customer quotes
 * before going live.
 */
const REVIEWS = [
  {
    quote:
      "We used to block two Saturdays a month just to shoot lecture updates. Now the faculty records once a semester and my team generates the rest from scripts. Our chemistry module went from four weeks of production to four days.",
    name: "Rhea Menon",
    role: "Head of Content, EduDesk",
    stars: 5,
    metric: "4 weeks → 4 days",
  },
  {
    quote:
      "I post six reels a week. There is no universe where I film six reels a week. My persona does the talking-head cuts and I spend my actual time writing hooks, which is the part that matters anyway.",
    name: "Karan Deshmukh",
    role: "Creator, 480K followers",
    stars: 5,
    metric: "6 posts / week",
  },
  {
    quote:
      "The voice clone is the part that surprised me. I expected a robot reading my script. What I got sounds like me on a good day — my pauses, my accent, the way I run sentences together.",
    name: "Aisha Qureshi",
    role: "Founder, Lingua",
    stars: 5,
    metric: "Voice match",
  },
  {
    quote:
      "We run video for eleven retainer clients. Persona AI cut our shoot days by roughly seventy percent and our margin per deliverable finally makes sense. The Studio plan pays for itself in the first week of the month.",
    name: "Nikhil Rao",
    role: "Creative Director, Nova Studios",
    stars: 5,
    metric: "-70% shoot days",
  },
  {
    quote:
      "Hindi output in my own voice was the unlock. Our tier-2 audience engagement doubled once the same instructor started speaking to them in their own language instead of a dubbed track.",
    name: "Sneha Iyer",
    role: "Programme Lead, SkillBridge",
    stars: 5,
    metric: "2× engagement",
  },
  {
    quote:
      "I was sceptical about the five-minute upload rule until I ignored it and uploaded ninety seconds. The result was rough. Re-recorded twelve clean minutes on a white wall and the difference was night and day — follow the guidelines.",
    name: "Arjun Pillai",
    role: "Independent educator",
    stars: 4,
    metric: "12 min upload",
  },
];

const HEADLINE_STATS = [
  { value: "4.8", label: "Average rating", sub: "across early-access users" },
  { value: "70%", label: "Less production time", sub: "reported by agency users" },
  { value: "12", label: "Languages shipped", sub: "in every plan" },
  { value: "1080p", label: "Export quality", sub: "no watermark, ever" },
];

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={
            i < count ? "h-3.5 w-3.5 fill-amber text-amber" : "h-3.5 w-3.5 text-ink-600"
          }
        />
      ))}
    </div>
  );
}

export default function Reviews() {
  return (
    <section id="reviews" className="relative bg-ink-950 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-accent" />
            <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-accent-bright">
              Reviews
            </span>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h2 className="mt-6 max-w-3xl font-podium text-[clamp(2rem,5vw,4rem)] uppercase leading-[0.95] tracking-tight text-white">
            What early users say.
          </h2>
        </Reveal>

        {/* Headline stats */}
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-ink-800 bg-ink-800 sm:grid-cols-2 lg:grid-cols-4">
          {HEADLINE_STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 70} className="bg-ink-900">
              <div className="p-8 text-center">
                <div className="font-inter text-3xl font-bold tracking-tight text-white lg:text-4xl">
                  {stat.value}
                </div>
                <div className="mt-2 font-inter text-[11px] uppercase tracking-widest text-accent-bright">
                  {stat.label}
                </div>
                <div className="mt-1 font-inter text-xs text-ink-500">{stat.sub}</div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Testimonials */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {REVIEWS.map((review, i) => (
            <Reveal key={review.name} delay={(i % 3) * 90} className="min-w-0">
              <figure className="flex h-full flex-col rounded-2xl border border-ink-800 bg-ink-900/60 p-6 transition-colors hover:border-ink-700 sm:p-8">
                <div className="flex items-center justify-between">
                  <Stars count={review.stars} />
                  <Quote className="h-5 w-5 text-ink-700" />
                </div>

                <blockquote className="mt-6 grow font-inter text-sm leading-relaxed text-ink-200">
                  “{review.quote}”
                </blockquote>

                {/* flex-wrap keeps the caption's min-content narrow enough for 360px phones */}
                <figcaption className="mt-8 flex flex-wrap items-center gap-4 border-t border-ink-800 pt-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dim font-inter text-sm font-semibold text-white">
                    {review.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-inter text-sm font-semibold text-white">
                      {review.name}
                    </div>
                    <div className="truncate font-inter text-xs text-ink-500">
                      {review.role}
                    </div>
                  </div>
                  <div className="ml-auto shrink-0 rounded-full border border-ink-700 px-3 py-1 font-inter text-[10px] uppercase tracking-widest text-ink-400">
                    {review.metric}
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

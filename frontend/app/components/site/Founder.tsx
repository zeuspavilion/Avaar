// Made by Abhishek Sajeev Nair
"use client";

import {
  Briefcase,
  GraduationCap,
  Lightbulb,
  Mail,
  MapPin,
  Rocket,
  Users,
} from "lucide-react";
import { ENTERPRISE_EMAIL } from "../../lib/plans";
import Reveal from "./Reveal";

const CONTACT_EMAIL = ENTERPRISE_EMAIL;

const CREDENTIALS = [
  {
    icon: GraduationCap,
    label: "Education",
    value: "Third year B.Tech",
    sub: "Abhishek — Computer Science & Engineering. Zia — Artificial Intelligence and Data Science. Pillai College of Engineering, Panvel",
  },
  {
    icon: Lightbulb,
    label: "Innovation Cell",
    value: "Associate Member",
    sub: "Innovation Cell, Pillai College of Engineering",
  },
  {
    icon: Users,
    label: "Technical Community",
    value: "Technical Team Member",
    sub: "Google Developer Groups on Campus, Pillai College of Engineering",
  },
  {
    icon: Briefcase,
    label: "Ventures",
    value: "Founders of three startups",
    sub: "Social Media Growth Academy · Crossword Media — Connecting Brands. Creating Impact.",
  },
  {
    icon: Rocket,
    label: "Experience",
    value: "Cybersecurity & Full Stack Development",
    sub: "NETWORKWALKS Technologies and CodeAlpha",
  },
  {
    icon: MapPin,
    label: "Built in",
    value: "India",
    sub: "The country's only Persona AI avatar platform",
  },
];

export default function Founder() {
  return (
    <section id="founder" className="relative overflow-hidden bg-ink-950 py-16 sm:py-24 lg:py-32">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <Reveal>
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-accent" />
                <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-accent-bright">
                  The founders
                </span>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <h2 className="mt-6 font-podium uppercase leading-[0.95] tracking-tight text-white">
                <span className="block text-[clamp(2rem,5.4vw,4.1rem)]">
                  Abhishek Nair
                </span>
                <span className="mt-1.5 block font-inter text-xs font-medium tracking-[0.22em] text-accent-bright sm:text-sm">
                  Founder &amp; Project Lead
                </span>
                <span className="mt-5 block text-[clamp(1.2rem,2.8vw,2rem)] text-ink-300">
                  Zia Momin
                </span>
                <span className="mt-1 block font-inter text-[11px] font-medium tracking-[0.22em] text-ink-400">
                  Co-founder, Backend
                </span>
              </h2>
            </Reveal>

            <Reveal delay={180}>
              <p className="mt-8 max-w-xl font-inter text-base leading-relaxed text-ink-300">
                Persona AI is led by Abhishek Nair, Founder &amp; Project Lead.
                Abhishek is a third-year B.Tech Computer Science &amp;
                Engineering student at Pillai College of Engineering and an
                associate member of the college&apos;s Innovation Cell. He is
                the founder of two startups, including{" "}
                <span className="text-white">Social Media Growth Academy</span>,
                where the same problem kept surfacing: creators and educators
                had far more to say than they had time to film.
              </p>
            </Reveal>

            <Reveal delay={210}>
              <p className="mt-4 max-w-lg font-inter text-sm leading-relaxed text-ink-400">
                Zia Momin, Co-founder, Backend, is a third-year B.Tech
                Artificial Intelligence and Data Science student at Pillai
                College of Engineering, Panvel, and a technical team member at
                Google Developer Groups on Campus. He is the founder and creator
                of <span className="text-ink-200">Crossword Media</span>, with
                hands-on experience in backend engineering, web development, AI
                and cybersecurity, including internships with NETWORKWALKS
                Technologies and CodeAlpha.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <p className="mt-5 max-w-xl font-inter text-base leading-relaxed text-ink-300">
                Persona AI is the answer to that — India&apos;s only dedicated
                Persona AI avatar platform, built here, for creators and
                institutions here. Voice cloning, lip sync and multilingual
                delivery in one product, priced in rupees, without a foreign
                subscription in the way.
              </p>
            </Reveal>

            <Reveal delay={260}>
              <div className="mt-10 flex flex-wrap">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="btn-shine inline-flex w-full items-center justify-center gap-3 border border-white/25 px-5 py-4 font-inter text-xs uppercase tracking-widest text-white hover:border-white/60 hover:bg-white/10 sm:w-auto sm:justify-start sm:px-7"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="break-all">{CONTACT_EMAIL}</span>
                </a>
              </div>
            </Reveal>
          </div>

          {/* Credential cards */}
          <div className="grid gap-px overflow-hidden rounded-2xl border border-ink-800 bg-ink-800 sm:grid-cols-2 lg:grid-cols-1">
            {CREDENTIALS.map((item, i) => (
              <Reveal key={item.label} delay={i * 90} className="bg-ink-900">
                <div className="hover-lift group flex h-full items-start gap-4 p-6 sm:p-7">
                  <span className="lift-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ink-700 bg-ink-850">
                    <item.icon className="h-5 w-5 text-accent-bright" />
                  </span>
                  <div>
                    <div className="font-inter text-[10px] uppercase tracking-[0.25em] text-ink-500">
                      {item.label}
                    </div>
                    <div className="mt-2 font-inter text-sm font-semibold text-white">
                      {item.value}
                    </div>
                    <div className="mt-1 font-inter text-xs text-ink-400">
                      {item.sub}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Navbar from "../components/site/Navbar";
import PricingSection from "../components/site/PricingSection";
import Footer from "../components/site/Footer";
import ScrollProgress from "../components/site/ScrollProgress";
import Reveal from "../components/site/Reveal";
import { ENTERPRISE_EMAIL, PLANS, formatINR } from "../lib/plans";

export const metadata: Metadata = {
  title: "Pricing — Persona AI",
  description:
    `One-time minute packs for AI avatar video: ${PLANS.map((p) => `${formatINR(p.price)} for ${p.minutes} minutes`).join(", ")}. Enterprise plans on request.`,
};

const FAQS = [
  {
    q: "What counts as a minute?",
    a: "Minutes are counted on the final rendered output. A 90-second video costs 1.5 minutes from your pack. Scripts you write but never render cost nothing, and failed jobs are never charged.",
  },
  {
    q: "Is this a subscription?",
    a: "No. Each plan is a one-time pack of minutes. When you run out, buy another pack — there is no monthly auto-charge and nothing renews without you asking.",
  },
  {
    q: "Do minutes expire?",
    a: "No. Minutes do not expire automatically. They stay on your account until you use them, and nothing renews without you asking.",
  },
  {
    q: "How many personas can I create?",
    a: "You can save a persona for each presenter you record. Saved personas stay in this browser profile on your device, so use your own private device. A persona is one recorded person — you can generate as many videos as your minutes allow from each.",
  },
  {
    q: "What quality is the export?",
    a: "MP4 with no watermark on every plan, including Creator. The output keeps the resolution and frame rate of your recording, so a 1080p upload gives a 1080p export. The output is yours to publish commercially.",
  },
  {
    q: "How is payment handled right now?",
    a: "Online payments are not live yet. Choose a plan and access is granted immediately — settlement is handled manually over email while the gateway is being set up.",
  },
  {
    q: "What if I need more than 1200 minutes?",
    a: `That's the enterprise tier — custom minute volumes, extra saved personas and onboarding for your team. Email ${ENTERPRISE_EMAIL} and you'll get a direct reply.`,
  },
  {
    q: "Can I clone someone else's face or voice?",
    a: "Only with their explicit written consent. Persona AI is built for people replicating their own likeness; cloning a person without permission violates the terms of use and gets the account terminated.",
  },
];

export default function PricingPage() {
  return (
    <>
      <ScrollProgress />
      <Navbar solid />

      <section className="relative overflow-hidden bg-ink-950 pb-6 pt-20 sm:pt-28">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-accent" />
            <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-accent-bright">
              Pricing
            </span>
          </div>
          <h1 className="mt-6 max-w-4xl font-podium text-[clamp(2.4rem,6vw,5rem)] uppercase leading-[0.92] tracking-tight text-white">
            Buy minutes. Generate video.
          </h1>
          <p className="mt-6 max-w-2xl font-inter text-base leading-relaxed text-ink-400">
            No seats, no per-video fees, no monthly renewal you forget about.
            Every plan is a one-time pack of generated video minutes, billed in
            rupees.
          </p>
        </div>
      </section>

      <PricingSection bare />

      {/* FAQ */}
      <section className="bg-ink-950 py-24">
        <div className="mx-auto max-w-4xl px-6 sm:px-10 lg:px-16">
          <Reveal>
            <h2 className="font-podium text-[clamp(1.8rem,4vw,3rem)] uppercase tracking-tight text-white">
              Questions
            </h2>
          </Reveal>

          <div className="mt-10 divide-y divide-ink-800 border-y border-ink-800">
            {FAQS.map((faq, i) => (
              <Reveal key={faq.q} delay={i * 50}>
                <details className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-inter text-base font-medium text-white">
                    {faq.q}
                    <span className="shrink-0 font-inter text-2xl leading-none text-ink-500 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-4 max-w-2xl font-inter text-sm leading-relaxed text-ink-400">
                    {faq.a}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Building2, Check, Mail, Sparkles } from "lucide-react";
import { ENTERPRISE_EMAIL, PLANS, formatINR } from "../../lib/plans";
import { useSession } from "../../lib/session";
import Reveal from "./Reveal";

interface Props {
  /** Hides the eyebrow/heading when the page already has its own header. */
  bare?: boolean;
}

export default function PricingSection({ bare = false }: Props) {
  const { user, activatePlan } = useSession();
  const router = useRouter();

  const choosePlan = (planId: (typeof PLANS)[number]["id"]) => {
    if (!user) {
      // Not signed in yet — carry the choice through registration.
      router.push(`/register?plan=${planId}`);
      return;
    }
    activatePlan(planId);
    router.push("/dashboard?activated=" + planId);
  };

  return (
    <section id="pricing" className="relative bg-ink-900 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        {!bare && (
          <>
            <Reveal>
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-accent" />
                <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-accent-bright">
                  Pricing
                </span>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <h2 className="mt-6 max-w-3xl font-podium text-[clamp(2rem,5vw,4rem)] uppercase leading-[0.95] tracking-tight text-white">
                Pay for minutes, not for seats.
              </h2>
            </Reveal>

            <Reveal delay={140}>
              <p className="mt-6 max-w-2xl font-inter text-base leading-relaxed text-ink-400">
                Every plan is a one-time pack of generated video minutes. Minutes
                are counted on final rendered output — drafts you discard before
                rendering cost you nothing.
              </p>
            </Reveal>
          </>
        )}

        {/* Plan cards */}
        <div className={`grid gap-6 lg:grid-cols-3 ${bare ? "" : "mt-16"}`}>
          {PLANS.map((plan, i) => {
            const active = user?.plan === plan.id;
            return (
              <Reveal key={plan.id} delay={i * 90}>
                <div
                  className={[
                    "relative flex h-full flex-col rounded-2xl border p-8 lg:p-10",
                    plan.highlight
                      ? "border-accent/50 bg-gradient-to-b from-accent-dim/20 to-ink-900"
                      : "border-ink-800 bg-ink-900/60",
                  ].join(" ")}
                >
                  {plan.highlight && (
                    <span className="absolute -top-3 left-8 rounded-full bg-accent px-3 py-1 font-inter text-[10px] font-semibold uppercase tracking-widest text-white">
                      Most popular
                    </span>
                  )}

                  <h3 className="font-podium text-2xl uppercase tracking-wide text-white">
                    {plan.name}
                  </h3>
                  <p className="mt-2 font-inter text-sm text-ink-400">
                    {plan.tagline}
                  </p>

                  <div className="mt-8 flex items-baseline gap-2">
                    <span className="font-inter text-4xl font-bold tracking-tight text-white lg:text-5xl">
                      {formatINR(plan.price)}
                    </span>
                    <span className="font-inter text-sm text-ink-500">one-time</span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-ink-700 px-3 py-1 font-inter text-[11px] uppercase tracking-widest text-ink-300">
                      {plan.minutes} minutes
                    </span>
                    <span className="rounded-full border border-ink-800 px-3 py-1 font-inter text-[11px] uppercase tracking-widest text-ink-500">
                      {plan.perMinute}
                    </span>
                  </div>

                  <ul className="mt-8 grow space-y-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex gap-3 font-inter text-sm text-ink-300"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-bright" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => choosePlan(plan.id)}
                    disabled={active}
                    className={[
                      "mt-10 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 font-inter text-xs font-semibold uppercase tracking-widest transition-colors",
                      active
                        ? "cursor-default border border-mint/40 bg-mint/10 text-mint"
                        : plan.highlight
                          ? "bg-accent text-white hover:bg-accent-bright"
                          : "border border-ink-600 text-white hover:border-ink-400 hover:bg-white/5",
                    ].join(" ")}
                  >
                    {active ? (
                      <>
                        <Check className="h-4 w-4" /> Your current plan
                      </>
                    ) : (
                      <>
                        Get {plan.name}
                        <ArrowUpRight className="h-4 w-4" />
                      </>
                    )}
                  </button>

                  <p className="mt-3 text-center font-inter text-[11px] text-ink-500">
                    Instant access — online payments are not live yet, so plans
                    are activated manually.
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Enterprise */}
        <Reveal delay={60}>
          <div className="mt-8 flex flex-col gap-8 rounded-2xl border border-ink-800 bg-ink-950 p-8 lg:flex-row lg:items-center lg:justify-between lg:p-12">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 font-inter text-[11px] uppercase tracking-[0.25em] text-ink-500">
                <Building2 className="h-4 w-4" /> Enterprise
              </div>
              <h3 className="mt-4 font-podium text-2xl uppercase tracking-wide text-white lg:text-3xl">
                Need more than 1200 minutes?
              </h3>
              <p className="mt-4 font-inter text-sm leading-relaxed text-ink-400">
                For institutions, media houses and teams running avatars at
                volume: custom minute packs, dedicated GPU capacity, multiple
                personas per seat, API access and a private deployment option.
                For enterprise use, contact me directly.
              </p>
            </div>

            <div className="shrink-0">
              <a
                href={`mailto:${ENTERPRISE_EMAIL}?subject=Persona%20AI%20enterprise%20enquiry`}
                className="group flex items-center justify-center gap-3 rounded-xl bg-white px-8 py-4 font-inter text-xs font-semibold uppercase tracking-widest text-ink-950 transition-colors hover:bg-ink-200"
              >
                <Mail className="h-4 w-4" />
                Contact for enterprise
              </a>
              <p className="mt-3 text-center font-inter text-xs text-ink-400 lg:text-right">
                {ENTERPRISE_EMAIL}
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-accent/25 bg-accent/[0.05] p-6 sm:flex-row sm:items-center">
            <Sparkles className="h-5 w-5 shrink-0 text-accent-bright" />
            <p className="font-inter text-sm text-ink-300">
              Not sure which pack fits? Start with{" "}
              <span className="text-white">Creator</span> — 500 minutes is roughly
              250 short-form reels or 40 course lessons. You can move up any time.
            </p>
            <Link
              href="/register"
              className="ml-auto shrink-0 font-inter text-xs font-semibold uppercase tracking-widest text-accent-bright hover:text-white"
            >
              Create account →
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

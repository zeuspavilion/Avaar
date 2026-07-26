"use client";

import { useRouter } from "next/navigation";
import { Building2, Check, Mail, Zap } from "lucide-react";
import { ENTERPRISE_EMAIL, PLANS, formatINR, planById } from "../../lib/plans";
import { planMinutes, useSession } from "../../lib/session";

export default function PlanView() {
  const { user, activatePlan } = useSession();
  const router = useRouter();

  if (!user) return null;

  const plan = planById(user.plan);
  const included = planMinutes(user);
  const used = user.minutesUsed;
  const remaining = Math.max(0, Math.round((included - used) * 10) / 10);
  const pct = included ? Math.min(100, Math.round((used / included) * 100)) : 0;

  const choose = (id: (typeof PLANS)[number]["id"]) => {
    activatePlan(id);
    router.push(`/dashboard?activated=${id}`);
  };

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-podium text-3xl uppercase tracking-tight text-white lg:text-4xl">
        Plan and usage
      </h1>
      <p className="mt-2 font-inter text-sm text-ink-400">
        Minute packs are one-time. Nothing renews automatically.
      </p>

      {/* Current plan */}
      <div className="mt-8 rounded-2xl border border-ink-800 bg-ink-900/60 p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="font-inter text-[10px] uppercase tracking-[0.25em] text-ink-500">
              Current plan
            </div>
            <div className="mt-2 font-podium text-2xl uppercase tracking-wide text-white">
              {plan ? plan.name : "No plan active"}
            </div>
            {plan && (
              <div className="mt-1 font-inter text-sm text-ink-400">
                {formatINR(plan.price)} · {plan.minutes} minutes · {plan.perMinute}
              </div>
            )}
          </div>

          {plan && (
            <div className="text-right">
              <div className="font-inter text-3xl font-bold tracking-tight text-white">
                {remaining}
              </div>
              <div className="font-inter text-xs text-ink-500">
                minutes remaining
              </div>
            </div>
          )}
        </div>

        {plan && (
          <>
            <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-ink-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent to-accent-bright transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-3 flex justify-between font-inter text-xs text-ink-500">
              <span>{used} minutes used</span>
              <span>{included} minutes included</span>
            </div>
          </>
        )}
      </div>

      {/* Packs */}
      <h2 className="mt-12 font-inter text-sm font-semibold uppercase tracking-widest text-white">
        {plan ? "Switch or top up" : "Choose a pack"}
      </h2>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {PLANS.map((p) => {
          const active = user.plan === p.id;
          return (
            <div
              key={p.id}
              className={[
                "flex flex-col rounded-2xl border p-7",
                p.highlight
                  ? "border-accent/50 bg-gradient-to-b from-accent-dim/20 to-ink-900"
                  : "border-ink-800 bg-ink-900/60",
              ].join(" ")}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-podium text-xl uppercase tracking-wide text-white">
                  {p.name}
                </h3>
                {p.highlight && (
                  <span className="rounded-full bg-accent px-2.5 py-1 font-inter text-[9px] font-semibold uppercase tracking-widest text-white">
                    Popular
                  </span>
                )}
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-inter text-3xl font-bold tracking-tight text-white">
                  {formatINR(p.price)}
                </span>
                <span className="font-inter text-xs text-ink-500">one-time</span>
              </div>
              <div className="mt-2 font-inter text-sm text-ink-400">
                {p.minutes} minutes of generated video
              </div>

              <ul className="mt-6 grow space-y-2.5">
                {p.features.slice(0, 5).map((f) => (
                  <li
                    key={f}
                    className="flex gap-2.5 font-inter text-[13px] text-ink-300"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-bright" />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => choose(p.id)}
                disabled={active}
                className={[
                  "mt-7 flex items-center justify-center gap-2 rounded-xl py-3.5 font-inter text-[11px] font-semibold uppercase tracking-widest transition-colors",
                  active
                    ? "cursor-default border border-mint/40 bg-mint/10 text-mint"
                    : p.highlight
                      ? "bg-accent text-white hover:bg-accent-bright"
                      : "border border-ink-600 text-white hover:bg-white/5",
                ].join(" ")}
              >
                {active ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Active
                  </>
                ) : (
                  <>
                    <Zap className="h-3.5 w-3.5" /> Activate {p.name}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-ink-800 bg-ink-900/40 p-6 sm:flex-row sm:items-center">
        <Building2 className="h-5 w-5 shrink-0 text-ink-400" />
        <p className="flex-1 font-inter text-sm text-ink-300">
          Need more than 1200 minutes, multiple personas per seat, or API access?
          That&apos;s the enterprise tier.
        </p>
        <a
          href={`mailto:${ENTERPRISE_EMAIL}?subject=Persona%20AI%20enterprise%20enquiry`}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 font-inter text-[11px] font-semibold uppercase tracking-widest text-ink-950 transition-colors hover:bg-ink-200"
        >
          <Mail className="h-3.5 w-3.5" />
          Contact
        </a>
      </div>

      <p className="mt-6 font-inter text-xs leading-relaxed text-ink-500">
        Online payments are not live yet. Activating a pack here grants access
        immediately; settlement is arranged over email at{" "}
        <span className="text-ink-300">{ENTERPRISE_EMAIL}</span>.
      </p>
    </div>
  );
}
